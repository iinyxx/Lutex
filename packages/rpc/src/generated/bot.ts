import type * as grpc from '@grpc/grpc-js';
import type { MessageTypeDefinition } from '@grpc/proto-loader';

import type { BotServiceClient as _lutex_bot_v1_BotServiceClient, BotServiceDefinition as _lutex_bot_v1_BotServiceDefinition } from './lutex/bot/v1/BotService';
import type { DashboardGuildRequest as _lutex_bot_v1_DashboardGuildRequest, DashboardGuildRequest__Output as _lutex_bot_v1_DashboardGuildRequest__Output } from './lutex/bot/v1/DashboardGuildRequest';
import type { DashboardGuildResponse as _lutex_bot_v1_DashboardGuildResponse, DashboardGuildResponse__Output as _lutex_bot_v1_DashboardGuildResponse__Output } from './lutex/bot/v1/DashboardGuildResponse';
import type { DashboardServiceClient as _lutex_bot_v1_DashboardServiceClient, DashboardServiceDefinition as _lutex_bot_v1_DashboardServiceDefinition } from './lutex/bot/v1/DashboardService';
import type { FetchGuildRequest as _lutex_bot_v1_FetchGuildRequest, FetchGuildRequest__Output as _lutex_bot_v1_FetchGuildRequest__Output } from './lutex/bot/v1/FetchGuildRequest';
import type { FetchGuildResponse as _lutex_bot_v1_FetchGuildResponse, FetchGuildResponse__Output as _lutex_bot_v1_FetchGuildResponse__Output } from './lutex/bot/v1/FetchGuildResponse';
import type { FetchMemberRequest as _lutex_bot_v1_FetchMemberRequest, FetchMemberRequest__Output as _lutex_bot_v1_FetchMemberRequest__Output } from './lutex/bot/v1/FetchMemberRequest';
import type { FetchMemberResponse as _lutex_bot_v1_FetchMemberResponse, FetchMemberResponse__Output as _lutex_bot_v1_FetchMemberResponse__Output } from './lutex/bot/v1/FetchMemberResponse';
import type { GuildChannel as _lutex_bot_v1_GuildChannel, GuildChannel__Output as _lutex_bot_v1_GuildChannel__Output } from './lutex/bot/v1/GuildChannel';
import type { GuildRole as _lutex_bot_v1_GuildRole, GuildRole__Output as _lutex_bot_v1_GuildRole__Output } from './lutex/bot/v1/GuildRole';
import type { GuildSnapshot as _lutex_bot_v1_GuildSnapshot, GuildSnapshot__Output as _lutex_bot_v1_GuildSnapshot__Output } from './lutex/bot/v1/GuildSnapshot';
import type { GuildUpdateRequest as _lutex_bot_v1_GuildUpdateRequest, GuildUpdateRequest__Output as _lutex_bot_v1_GuildUpdateRequest__Output } from './lutex/bot/v1/GuildUpdateRequest';
import type { GuildUpdateResponse as _lutex_bot_v1_GuildUpdateResponse, GuildUpdateResponse__Output as _lutex_bot_v1_GuildUpdateResponse__Output } from './lutex/bot/v1/GuildUpdateResponse';
import type { GuildUpdateServiceClient as _lutex_bot_v1_GuildUpdateServiceClient, GuildUpdateServiceDefinition as _lutex_bot_v1_GuildUpdateServiceDefinition } from './lutex/bot/v1/GuildUpdateService';
import type { HealthCheckRequest as _lutex_bot_v1_HealthCheckRequest, HealthCheckRequest__Output as _lutex_bot_v1_HealthCheckRequest__Output } from './lutex/bot/v1/HealthCheckRequest';
import type { HealthCheckResponse as _lutex_bot_v1_HealthCheckResponse, HealthCheckResponse__Output as _lutex_bot_v1_HealthCheckResponse__Output } from './lutex/bot/v1/HealthCheckResponse';
import type { ReadImageRequest as _lutex_bot_v1_ReadImageRequest, ReadImageRequest__Output as _lutex_bot_v1_ReadImageRequest__Output } from './lutex/bot/v1/ReadImageRequest';
import type { ReadImageResponse as _lutex_bot_v1_ReadImageResponse, ReadImageResponse__Output as _lutex_bot_v1_ReadImageResponse__Output } from './lutex/bot/v1/ReadImageResponse';
import type { StorageServiceClient as _lutex_bot_v1_StorageServiceClient, StorageServiceDefinition as _lutex_bot_v1_StorageServiceDefinition } from './lutex/bot/v1/StorageService';
import type { UploadAccessRequest as _lutex_bot_v1_UploadAccessRequest, UploadAccessRequest__Output as _lutex_bot_v1_UploadAccessRequest__Output } from './lutex/bot/v1/UploadAccessRequest';
import type { UploadAccessResponse as _lutex_bot_v1_UploadAccessResponse, UploadAccessResponse__Output as _lutex_bot_v1_UploadAccessResponse__Output } from './lutex/bot/v1/UploadAccessResponse';

type SubtypeConstructor<Constructor extends new (...args: any) => any, Subtype> = {
  new(...args: ConstructorParameters<Constructor>): Subtype;
};

export interface ProtoGrpcType {
  lutex: {
    bot: {
      v1: {
        BotService: SubtypeConstructor<typeof grpc.Client, _lutex_bot_v1_BotServiceClient> & { service: _lutex_bot_v1_BotServiceDefinition }
        DashboardGuildRequest: MessageTypeDefinition<_lutex_bot_v1_DashboardGuildRequest, _lutex_bot_v1_DashboardGuildRequest__Output>
        DashboardGuildResponse: MessageTypeDefinition<_lutex_bot_v1_DashboardGuildResponse, _lutex_bot_v1_DashboardGuildResponse__Output>
        DashboardService: SubtypeConstructor<typeof grpc.Client, _lutex_bot_v1_DashboardServiceClient> & { service: _lutex_bot_v1_DashboardServiceDefinition }
        FetchGuildRequest: MessageTypeDefinition<_lutex_bot_v1_FetchGuildRequest, _lutex_bot_v1_FetchGuildRequest__Output>
        FetchGuildResponse: MessageTypeDefinition<_lutex_bot_v1_FetchGuildResponse, _lutex_bot_v1_FetchGuildResponse__Output>
        FetchMemberRequest: MessageTypeDefinition<_lutex_bot_v1_FetchMemberRequest, _lutex_bot_v1_FetchMemberRequest__Output>
        FetchMemberResponse: MessageTypeDefinition<_lutex_bot_v1_FetchMemberResponse, _lutex_bot_v1_FetchMemberResponse__Output>
        GuildChannel: MessageTypeDefinition<_lutex_bot_v1_GuildChannel, _lutex_bot_v1_GuildChannel__Output>
        GuildRole: MessageTypeDefinition<_lutex_bot_v1_GuildRole, _lutex_bot_v1_GuildRole__Output>
        GuildSnapshot: MessageTypeDefinition<_lutex_bot_v1_GuildSnapshot, _lutex_bot_v1_GuildSnapshot__Output>
        GuildUpdateRequest: MessageTypeDefinition<_lutex_bot_v1_GuildUpdateRequest, _lutex_bot_v1_GuildUpdateRequest__Output>
        GuildUpdateResponse: MessageTypeDefinition<_lutex_bot_v1_GuildUpdateResponse, _lutex_bot_v1_GuildUpdateResponse__Output>
        GuildUpdateService: SubtypeConstructor<typeof grpc.Client, _lutex_bot_v1_GuildUpdateServiceClient> & { service: _lutex_bot_v1_GuildUpdateServiceDefinition }
        HealthCheckRequest: MessageTypeDefinition<_lutex_bot_v1_HealthCheckRequest, _lutex_bot_v1_HealthCheckRequest__Output>
        HealthCheckResponse: MessageTypeDefinition<_lutex_bot_v1_HealthCheckResponse, _lutex_bot_v1_HealthCheckResponse__Output>
        ReadImageRequest: MessageTypeDefinition<_lutex_bot_v1_ReadImageRequest, _lutex_bot_v1_ReadImageRequest__Output>
        ReadImageResponse: MessageTypeDefinition<_lutex_bot_v1_ReadImageResponse, _lutex_bot_v1_ReadImageResponse__Output>
        StorageService: SubtypeConstructor<typeof grpc.Client, _lutex_bot_v1_StorageServiceClient> & { service: _lutex_bot_v1_StorageServiceDefinition }
        UploadAccessRequest: MessageTypeDefinition<_lutex_bot_v1_UploadAccessRequest, _lutex_bot_v1_UploadAccessRequest__Output>
        UploadAccessResponse: MessageTypeDefinition<_lutex_bot_v1_UploadAccessResponse, _lutex_bot_v1_UploadAccessResponse__Output>
      }
    }
  }
}

