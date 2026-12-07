// Original file: proto/lutex/v1/bot.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { GuildUpdateRequest as _lutex_bot_v1_GuildUpdateRequest, GuildUpdateRequest__Output as _lutex_bot_v1_GuildUpdateRequest__Output } from '../../../lutex/bot/v1/GuildUpdateRequest';
import type { GuildUpdateResponse as _lutex_bot_v1_GuildUpdateResponse, GuildUpdateResponse__Output as _lutex_bot_v1_GuildUpdateResponse__Output } from '../../../lutex/bot/v1/GuildUpdateResponse';
import type { HealthCheckRequest as _lutex_bot_v1_HealthCheckRequest, HealthCheckRequest__Output as _lutex_bot_v1_HealthCheckRequest__Output } from '../../../lutex/bot/v1/HealthCheckRequest';
import type { HealthCheckResponse as _lutex_bot_v1_HealthCheckResponse, HealthCheckResponse__Output as _lutex_bot_v1_HealthCheckResponse__Output } from '../../../lutex/bot/v1/HealthCheckResponse';

export interface GuildUpdateServiceClient extends grpc.Client {
  Check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  
  PublishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  PublishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  PublishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  PublishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  publishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  publishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  publishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  publishGuildUpdate(argument: _lutex_bot_v1_GuildUpdateRequest, callback: grpc.requestCallback<_lutex_bot_v1_GuildUpdateResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface GuildUpdateServiceHandlers extends grpc.UntypedServiceImplementation {
  Check: grpc.handleUnaryCall<_lutex_bot_v1_HealthCheckRequest__Output, _lutex_bot_v1_HealthCheckResponse>;
  
  PublishGuildUpdate: grpc.handleUnaryCall<_lutex_bot_v1_GuildUpdateRequest__Output, _lutex_bot_v1_GuildUpdateResponse>;
  
}

export interface GuildUpdateServiceDefinition extends grpc.ServiceDefinition {
  Check: MethodDefinition<_lutex_bot_v1_HealthCheckRequest, _lutex_bot_v1_HealthCheckResponse, _lutex_bot_v1_HealthCheckRequest__Output, _lutex_bot_v1_HealthCheckResponse__Output>
  PublishGuildUpdate: MethodDefinition<_lutex_bot_v1_GuildUpdateRequest, _lutex_bot_v1_GuildUpdateResponse, _lutex_bot_v1_GuildUpdateRequest__Output, _lutex_bot_v1_GuildUpdateResponse__Output>
}
