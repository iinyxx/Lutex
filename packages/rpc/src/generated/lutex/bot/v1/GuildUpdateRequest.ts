// Original file: proto/lutex/v1/bot.proto


export interface GuildUpdateRequest {
  'requestId'?: (string);
  'guildId'?: (string);
  'kind'?: (string);
  'entityId'?: (string);
  'clientPosition'?: (number);
  'payloadJson'?: (string);
  '_clientPosition'?: "clientPosition";
}

export interface GuildUpdateRequest__Output {
  'requestId': (string);
  'guildId': (string);
  'kind': (string);
  'entityId': (string);
  'clientPosition'?: (number);
  'payloadJson': (string);
  '_clientPosition'?: "clientPosition";
}
