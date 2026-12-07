// Original file: proto/lutex/v1/bot.proto

import type { GuildChannel as _lutex_bot_v1_GuildChannel, GuildChannel__Output as _lutex_bot_v1_GuildChannel__Output } from '../../../lutex/bot/v1/GuildChannel';
import type { GuildRole as _lutex_bot_v1_GuildRole, GuildRole__Output as _lutex_bot_v1_GuildRole__Output } from '../../../lutex/bot/v1/GuildRole';

export interface GuildSnapshot {
  'id'?: (string);
  'name'?: (string);
  'description'?: (string);
  'icon'?: (string);
  'banner'?: (string);
  'ownerId'?: (string);
  'clientPosition'?: (number);
  'channels'?: (_lutex_bot_v1_GuildChannel)[];
  'roles'?: (_lutex_bot_v1_GuildRole)[];
  '_description'?: "description";
  '_icon'?: "icon";
  '_banner'?: "banner";
  '_clientPosition'?: "clientPosition";
}

export interface GuildSnapshot__Output {
  'id': (string);
  'name': (string);
  'description'?: (string);
  'icon'?: (string);
  'banner'?: (string);
  'ownerId': (string);
  'clientPosition'?: (number);
  'channels': (_lutex_bot_v1_GuildChannel__Output)[];
  'roles': (_lutex_bot_v1_GuildRole__Output)[];
  '_description'?: "description";
  '_icon'?: "icon";
  '_banner'?: "banner";
  '_clientPosition'?: "clientPosition";
}
