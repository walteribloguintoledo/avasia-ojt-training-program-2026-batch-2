import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { randomUUID } from 'node:crypto';
import { db } from './prisma/db.js';

type SignupData = {
  full_name: string;
  nickname: string;
  address: string;
  birthday: string;
  contact_no: string;
  username: string;
  email: string;
  password: string;
};

type LoginData = {
  login: string;
  password: string;
};

type ProfileUpdate = Partial<
  Pick<SignupData, 'full_name' | 'nickname' | 'address' | 'birthday' | 'contact_no'>
> & { password?: string };

export type PublicUser = {
  id: number;
  full_name: string;
  nickname: string;
  address: string;
  birthday: string;
  contact_no: string;
  username: string;
  email: string;
};

@Injectable()
export class AppService {
  constructor(private readonly passwordHasher: PasswordHasher) {}

  async loginUser(input: unknown): Promise<PublicUser | null> {
    const { login, password } = parseLoginData(input);
    const identifier = login.toLowerCase();

    const usernameMatch = await db.orm.public.User
      .where({ username: identifier })
      .first();

    const user =
      usernameMatch ??
      await db.orm.public.User.where({ email: identifier }).first();

    const passwordIsValid = await this.passwordHasher.verify(
      password,
      user?.passwordHash,
    );

    if (!user || !passwordIsValid || !user.isActive) {
      return null;
    }

    if (this.passwordHasher.needsRehash(user.passwordHash)) {
      const passwordHash = await this.passwordHasher.hash(password);
      await db.orm.public.User
        .where({ id: user.id })
        .update({ passwordHash });
    }

    return toPublicUser(user);
  }

  async findActiveUserById(id: number): Promise<PublicUser | null> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      return null;
    }

    const user = await db.orm.public.User.first({ id });
    if (!user || !user.isActive) {
      return null;
    }

    return toPublicUser(user);
  }

  async editUser(
    id: number,
    input: unknown,
  ): Promise<{ user: PublicUser; passwordChanged: boolean }> {
    const updates = parseProfileUpdate(input);
    const { password, ...profileUpdates } = updates;

    if (!(await this.findActiveUserById(id))) {
      throw new NotFoundException('User not found.');
    }
    if (Object.keys(profileUpdates).length === 0 && !password) {
      throw new BadRequestException('Provide at least one profile field to update.');
    }

    try {
      let passwordHash: string | undefined;
      if (password) {
        const currentUser = await db.orm.public.User.first({ id });
        if (!currentUser || !currentUser.isActive) {
          throw new NotFoundException('User not found.');
        }
        if (await this.passwordHasher.verify(password, currentUser.passwordHash)) {
          throw new BadRequestException('Choose a password different from your current password.');
        }
        passwordHash = await this.passwordHasher.hash(password);
      }

      const user = await db.orm.public.User
        .where({ id, isActive: true })
        .update({ ...profileUpdates, ...(passwordHash ? { passwordHash } : {}) });

      if (!user) {
        throw new NotFoundException('User not found.');
      }

      return { user: toPublicUser(user), passwordChanged: Boolean(passwordHash) };
    } catch (error) {
      if (hasPostgresUniqueViolation(error)) {
        throw new ConflictException('That username or email is already in use.');
      }
      throw error;
    }
  }

  async deactivateUser(id: number): Promise<void> {
    if (!(await this.findActiveUserById(id))) {
      throw new NotFoundException('User not found.');
    }

    await db.orm.public.User
      .where({ id, isActive: true })
      .update({ isActive: false });
  }

  async createUser(input: unknown) {
    const signup = parseSignupData(input);
    const passwordHash = await this.passwordHasher.hash(signup.password);

    try {
      const user = await db.orm.public.User.create({
        uid: randomUUID(),
        full_name: signup.full_name,
        nickname: signup.nickname,
        address: signup.address,
        birthday: signup.birthday,
        contact_no: signup.contact_no,
        username: signup.username,
        email: signup.email,
        passwordHash,
        isActive: true,
      });

      return {
        user: {
          id: user.id,
          uid: user.uid,
          full_name: user.full_name,
          nickname: user.nickname,
          address: user.address,
          birthday: user.birthday,
          contact_no: user.contact_no,
          username: user.username,
          email: user.email,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      };
    } catch (error) {
      if (hasPostgresUniqueViolation(error)) {
        throw new ConflictException('That username or email is already in use.');
      }
      throw error;
    }
  }
}

function toPublicUser(user: {
  id: number;
  full_name: string;
  nickname: string;
  address: string;
  birthday: string;
  contact_no: string;
  username: string;
  email: string;
}): PublicUser {
  return {
    id: user.id,
    full_name: user.full_name,
    nickname: user.nickname,
    address: user.address,
    birthday: user.birthday,
    contact_no: user.contact_no,
    username: user.username,
    email: user.email,
  };
}

function parseSignupData(input: unknown): SignupData {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('A signup form is required.');
  }

  const body = input as Record<string, unknown>;
  const full_name = requiredText(body, 'full_name', 120);
  const nickname = requiredText(body, 'nickname', 60);
  const address = requiredText(body, 'address', 300);
  const birthday = requiredText(body, 'birthday', 10);
  const contact_no = requiredText(body, 'contact_no', 30);
  const username = requiredText(body, 'username', 30).toLowerCase();
  const email = requiredText(body, 'email', 254).toLowerCase();
  const password = requiredText(body, 'password', 128, false);
  validateBirthday(birthday);
  validateEmail(email);
  validateUsername(username);
  if (password.trim().length === 0 || password.length < 12) {
    throw new BadRequestException('Password must be at least 12 characters.');
  }

  return { full_name, nickname, address, birthday, contact_no, username, email, password };
}

function parseProfileUpdate(input: unknown): ProfileUpdate {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('Profile changes are required.');
  }

  const body = input as Record<string, unknown>;
  const allowedFields = new Set([
    'full_name',
    'nickname',
    'address',
    'birthday',
    'contact_no',
    'password',
  ]);

  for (const key of Object.keys(body)) {
    if (!allowedFields.has(key)) {
      throw new BadRequestException(`You cannot update ${key}.`);
    }
  }

  const updates: ProfileUpdate = {};
  if ('full_name' in body) updates.full_name = requiredText(body, 'full_name', 120);
  if ('nickname' in body) updates.nickname = requiredText(body, 'nickname', 60);
  if ('address' in body) updates.address = requiredText(body, 'address', 300);
  if ('birthday' in body) {
    updates.birthday = requiredText(body, 'birthday', 10);
    validateBirthday(updates.birthday);
  }
  if ('contact_no' in body) updates.contact_no = requiredText(body, 'contact_no', 30);
  if ('password' in body) {
    if (typeof body.password !== 'string' || body.password.length > 128) {
      throw new BadRequestException('Password must be 128 characters or fewer.');
    }
    if (body.password.length > 0) {
      if (body.password.trim().length === 0 || body.password.length < 12) {
        throw new BadRequestException('Password must be at least 12 characters.');
      }
      updates.password = body.password;
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new BadRequestException('Provide at least one profile field to update.');
  }

  return updates;
}

function validateBirthday(birthday: string): void {
  const parsedBirthday = new Date(`${birthday}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(birthday) ||
    Number.isNaN(parsedBirthday.getTime()) ||
    parsedBirthday.toISOString().slice(0, 10) !== birthday
  ) {
    throw new BadRequestException('Enter a valid birthday.');
  }

  const todayInManila = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Manila',
  });
  if (birthday >= todayInManila) {
    throw new BadRequestException('Birthday must be earlier than today.');
  }
}

function validateEmail(email: string): void {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestException('Enter a valid email address.');
  }
}

function validateUsername(username: string): void {
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    throw new BadRequestException('Username must be 3–30 characters using letters, numbers, dots, underscores, or hyphens.');
  }
}

function requiredText(body: Record<string, unknown>, key: string, maxLength: number, trim = true) {
  const value = body[key];
  if (typeof value !== 'string') {
    throw new BadRequestException(`${key} is required.`);
  }

  const result = trim ? value.trim() : value;
  if (result.length === 0 || result.length > maxLength) {
    throw new BadRequestException(`${key} must be between 1 and ${maxLength} characters.`);
  }
  return result;
}

function hasPostgresUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  while (current && typeof current === 'object') {
    const candidate = current as { code?: unknown; cause?: unknown };
    if (candidate.code === '23505') return true;
    current = candidate.cause;
  }
  return false;
}

function parseLoginData(input: unknown): LoginData {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('Login details are required.');
  }

  const body = input as Record<string, unknown>;

  if (
    typeof body.login !== 'string' ||
    body.login.trim() === '' ||
    typeof body.password !== 'string' ||
    body.password.length === 0
  ) {
    throw new BadRequestException('Username/email and password are required.');
  }

  return {
    login: body.login.trim(),
    password: body.password,
  };
}
