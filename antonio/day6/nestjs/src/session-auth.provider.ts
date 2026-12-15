import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { AppService, type PublicUser } from './app.service.js';

@Injectable()
export class AppSessionAuth extends SessionCookieProvider<PublicUser> {
  constructor(
    private readonly appService: AppService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected validate(session: SessionRecord) {
    return this.appService.findActiveUserById(Number(session.userId));
  }
}
