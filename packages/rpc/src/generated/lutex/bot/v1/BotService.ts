// Original file: proto/lutex/v1/bot.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { FetchGuildRequest as _lutex_bot_v1_FetchGuildRequest, FetchGuildRequest__Output as _lutex_bot_v1_FetchGuildRequest__Output } from '../../../lutex/bot/v1/FetchGuildRequest';
import type { FetchGuildResponse as _lutex_bot_v1_FetchGuildResponse, FetchGuildResponse__Output as _lutex_bot_v1_FetchGuildResponse__Output } from '../../../lutex/bot/v1/FetchGuildResponse';
import type { FetchMemberRequest as _lutex_bot_v1_FetchMemberRequest, FetchMemberRequest__Output as _lutex_bot_v1_FetchMemberRequest__Output } from '../../../lutex/bot/v1/FetchMemberRequest';
import type { FetchMemberResponse as _lutex_bot_v1_FetchMemberResponse, FetchMemberResponse__Output as _lutex_bot_v1_FetchMemberResponse__Output } from '../../../lutex/bot/v1/FetchMemberResponse';
import type { HealthCheckRequest as _lutex_bot_v1_HealthCheckRequest, HealthCheckRequest__Output as _lutex_bot_v1_HealthCheckRequest__Output } from '../../../lutex/bot/v1/HealthCheckRequest';
import type { HealthCheckResponse as _lutex_bot_v1_HealthCheckResponse, HealthCheckResponse__Output as _lutex_bot_v1_HealthCheckResponse__Output } from '../../../lutex/bot/v1/HealthCheckResponse';

export interface BotServiceClient extends grpc.Client {
  Check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  Check(argument: _lutex_bot_v1_HealthCheckRequest, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  check(argument: _lutex_bot_v1_HealthCheckRequest, callback: grpc.requestCallback<_lutex_bot_v1_HealthCheckResponse__Output>): grpc.ClientUnaryCall;
  
  FetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  FetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  FetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  FetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  fetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  fetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  fetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  fetchGuild(argument: _lutex_bot_v1_FetchGuildRequest, callback: grpc.requestCallback<_lutex_bot_v1_FetchGuildResponse__Output>): grpc.ClientUnaryCall;
  
  FetchMember(argument: _lutex_bot_v1_FetchMemberRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  FetchMember(argument: _lutex_bot_v1_FetchMemberRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  FetchMember(argument: _lutex_bot_v1_FetchMemberRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  FetchMember(argument: _lutex_bot_v1_FetchMemberRequest, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  fetchMember(argument: _lutex_bot_v1_FetchMemberRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  fetchMember(argument: _lutex_bot_v1_FetchMemberRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  fetchMember(argument: _lutex_bot_v1_FetchMemberRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  fetchMember(argument: _lutex_bot_v1_FetchMemberRequest, callback: grpc.requestCallback<_lutex_bot_v1_FetchMemberResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface BotServiceHandlers extends grpc.UntypedServiceImplementation {
  Check: grpc.handleUnaryCall<_lutex_bot_v1_HealthCheckRequest__Output, _lutex_bot_v1_HealthCheckResponse>;
  
  FetchGuild: grpc.handleUnaryCall<_lutex_bot_v1_FetchGuildRequest__Output, _lutex_bot_v1_FetchGuildResponse>;
  
  FetchMember: grpc.handleUnaryCall<_lutex_bot_v1_FetchMemberRequest__Output, _lutex_bot_v1_FetchMemberResponse>;
  
}

export interface BotServiceDefinition extends grpc.ServiceDefinition {
  Check: MethodDefinition<_lutex_bot_v1_HealthCheckRequest, _lutex_bot_v1_HealthCheckResponse, _lutex_bot_v1_HealthCheckRequest__Output, _lutex_bot_v1_HealthCheckResponse__Output>
  FetchGuild: MethodDefinition<_lutex_bot_v1_FetchGuildRequest, _lutex_bot_v1_FetchGuildResponse, _lutex_bot_v1_FetchGuildRequest__Output, _lutex_bot_v1_FetchGuildResponse__Output>
  FetchMember: MethodDefinition<_lutex_bot_v1_FetchMemberRequest, _lutex_bot_v1_FetchMemberResponse, _lutex_bot_v1_FetchMemberRequest__Output, _lutex_bot_v1_FetchMemberResponse__Output>
}
