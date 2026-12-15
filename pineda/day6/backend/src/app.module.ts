
import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication'

import { SessionAuth } from './auth/session-auth.provider.js';;

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      session: {
        absoluteTtl: '14d',
        idleTtl: '3d',

        // Development settings for localhost HTTP.
        cookieName: 'sid',
        cookie: {
          secure: false,
          sameSite: 'lax',
          path: '/',
        },

        trustedOrigins: ['http://localhost:3000'],
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, SessionAuth],
})
export class AppModule {}
