// Original file: proto/lutex/v1/bot.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { DashboardGuildRequest as _lutex_bot_v1_DashboardGuildRequest, DashboardGuildRequest__Output as _lutex_bot_v1_DashboardGuildRequest__Output } from '../../../lutex/bot/v1/DashboardGuildRequest';
import type { DashboardGuildResponse as _lutex_bot_v1_DashboardGuildResponse, DashboardGuildResponse__Output as _lutex_bot_v1_DashboardGuildResponse__Output } from '../../../lutex/bot/v1/DashboardGuildResponse';
import type { UploadAccessRequest as _lutex_bot_v1_UploadAccessRequest, UploadAccessRequest__Output as _lutex_bot_v1_UploadAccessRequest__Output } from '../../../lutex/bot/v1/UploadAccessRequest';
import type { UploadAccessResponse as _lutex_bot_v1_UploadAccessResponse, UploadAccessResponse__Output as _lutex_bot_v1_UploadAccessResponse__Output } from '../../../lutex/bot/v1/UploadAccessResponse';

export interface DashboardServiceClient extends grpc.Client {
  CheckUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  CheckUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  CheckUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  CheckUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  checkUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  checkUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  checkUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  checkUploadAccess(argument: _lutex_bot_v1_UploadAccessRequest, callback: grpc.requestCallback<_lutex_bot_v1_UploadAccessResponse__Output>): grpc.ClientUnaryCall;
  
  GetDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  GetDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  GetDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  GetDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  getDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  getDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  getDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  getDashboardGuild(argument: _lutex_bot_v1_DashboardGuildRequest, callback: grpc.requestCallback<_lutex_bot_v1_DashboardGuildResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface DashboardServiceHandlers extends grpc.UntypedServiceImplementation {
  CheckUploadAccess: grpc.handleUnaryCall<_lutex_bot_v1_UploadAccessRequest__Output, _lutex_bot_v1_UploadAccessResponse>;
  
  GetDashboardGuild: grpc.handleUnaryCall<_lutex_bot_v1_DashboardGuildRequest__Output, _lutex_bot_v1_DashboardGuildResponse>;
  
}

export interface DashboardServiceDefinition extends grpc.ServiceDefinition {
  CheckUploadAccess: MethodDefinition<_lutex_bot_v1_UploadAccessRequest, _lutex_bot_v1_UploadAccessResponse, _lutex_bot_v1_UploadAccessRequest__Output, _lutex_bot_v1_UploadAccessResponse__Output>
  GetDashboardGuild: MethodDefinition<_lutex_bot_v1_DashboardGuildRequest, _lutex_bot_v1_DashboardGuildResponse, _lutex_bot_v1_DashboardGuildRequest__Output, _lutex_bot_v1_DashboardGuildResponse__Output>
}
