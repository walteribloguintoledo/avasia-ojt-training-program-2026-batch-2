import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppSessionAuth } from './session-auth.provider.js';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      session: { trustedOrigins: ['http://localhost:3000'] },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, AppSessionAuth],
})
export class AppModule {}
