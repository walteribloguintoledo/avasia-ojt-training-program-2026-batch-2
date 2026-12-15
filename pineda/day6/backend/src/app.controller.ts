
import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Delete,
  Param,
  HttpCode,
} from '@nestjs/common';

import { AppService } from './app.service.js';

import { Public, SignInService } from '@nestjs/authentication';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Get('api/hello')
  getHello() {
    return {
      success: true,
      message: 'Hello from the backend!',
      timestamp: new Date(),
    };
  }
  @Public()
  @Post('api/signup')
  async signup(@Body() body: Record<string, unknown>) {
    const user = await this.appService.signup(body);

    return {
      success: true,
      message: 'Registration successful!',
      user,
    };
  }
  @Public()
  @Post('api/login')
  @HttpCode(200)
  async login(@Body() body: Record<string, unknown>) {

    // Step 1: Verify username/email and password.
    const user = await this.appService.login(body);

    // Step 2: Create a session and set the HTTP-only cookie.
    await this.signInService.signIn(user.uid, {
      method: 'password',
    });

    // Step 3: Return safe user information.
    return {
      success: true,
      message: 'Login successful!',
      user,
    };
  }

  @Put('api/update')
  async update(@Body() body: Record<string, unknown>) {
    const user = await this.appService.update(body);

    return {
      success: true,
      message: 'Update successful!',
      user,
    };
  }

  @Delete('api/delete/:uid')
  async deleteAccount(@Param('uid') uid: string) {
    const user = await this.appService.deleteAccount(uid);

    return {
      success: true,
      message: 'Your account has been deactivated successfully.',
      user,
    };
  }
}