// Original file: proto/lutex/v1/bot.proto

import type { GuildSnapshot as _lutex_bot_v1_GuildSnapshot, GuildSnapshot__Output as _lutex_bot_v1_GuildSnapshot__Output } from '../../../lutex/bot/v1/GuildSnapshot';

export interface FetchGuildResponse {
  'requestId'?: (string);
  'found'?: (boolean);
  'guild'?: (_lutex_bot_v1_GuildSnapshot | null);
}

export interface FetchGuildResponse__Output {
  'requestId': (string);
  'found': (boolean);
  'guild': (_lutex_bot_v1_GuildSnapshot__Output | null);
}
