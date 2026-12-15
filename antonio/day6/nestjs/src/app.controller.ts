import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { AppService, type PublicUser } from './app.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Post('users')
  createUser(@Body() body: unknown) {
    return this.appService.createUser(body);
  }

  @Patch('users/me')
  async editCurrentUser(
    @CurrentUser() user: PublicUser,
    @Body() body: unknown,
  ) {
    const result = await this.appService.editUser(user.id, body);
    if (result.passwordChanged) {
      await this.signInService.signOutEverywhere(String(user.id));
    }
    return result;
  }

  @Patch('users/me/deactivate')
  async deactivateCurrentUser(@CurrentUser() user: PublicUser) {
    await this.appService.deactivateUser(user.id);
    await this.signInService.signOutEverywhere(String(user.id));
    return { message: 'Account deactivated.' };
  }

  @Public()
  @Post('auth/login')
  @HttpCode(200)
  async login(@Body() body: unknown) {
    const user = await this.appService.loginUser(body);

    if (!user) {
      throw new UnauthorizedException(
        'Invalid username/email or password',
      );
    }

    await this.signInService.signIn(String(user.id), { method: 'password' });

    return { user };
  }

  @Get('users/me')
  getCurrentUser(@CurrentUser() user: PublicUser) {
    return { user };
  }

  @Post('auth/logout')
  @HttpCode(204)
  async logout() {
    await this.signInService.signOut();
  }
}
