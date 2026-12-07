// Original file: proto/lutex/v1/bot.proto


export interface GuildChannel {
  'id'?: (string);
  'name'?: (string);
  'type'?: (number);
  'parentId'?: (string);
  'nsfw'?: (boolean);
  'position'?: (number);
  '_parentId'?: "parentId";
  '_nsfw'?: "nsfw";
}

export interface GuildChannel__Output {
  'id': (string);
  'name': (string);
  'type': (number);
  'parentId'?: (string);
  'nsfw'?: (boolean);
  'position': (number);
  '_parentId'?: "parentId";
  '_nsfw'?: "nsfw";
}
