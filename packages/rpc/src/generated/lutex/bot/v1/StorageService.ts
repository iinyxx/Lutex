// Original file: proto/lutex/v1/bot.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { ReadImageRequest as _lutex_bot_v1_ReadImageRequest, ReadImageRequest__Output as _lutex_bot_v1_ReadImageRequest__Output } from '../../../lutex/bot/v1/ReadImageRequest';
import type { ReadImageResponse as _lutex_bot_v1_ReadImageResponse, ReadImageResponse__Output as _lutex_bot_v1_ReadImageResponse__Output } from '../../../lutex/bot/v1/ReadImageResponse';

export interface StorageServiceClient extends grpc.Client {
  ReadImage(argument: _lutex_bot_v1_ReadImageRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  ReadImage(argument: _lutex_bot_v1_ReadImageRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  ReadImage(argument: _lutex_bot_v1_ReadImageRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  ReadImage(argument: _lutex_bot_v1_ReadImageRequest, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  readImage(argument: _lutex_bot_v1_ReadImageRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  readImage(argument: _lutex_bot_v1_ReadImageRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  readImage(argument: _lutex_bot_v1_ReadImageRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  readImage(argument: _lutex_bot_v1_ReadImageRequest, callback: grpc.requestCallback<_lutex_bot_v1_ReadImageResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface StorageServiceHandlers extends grpc.UntypedServiceImplementation {
  ReadImage: grpc.handleUnaryCall<_lutex_bot_v1_ReadImageRequest__Output, _lutex_bot_v1_ReadImageResponse>;
  
}

export interface StorageServiceDefinition extends grpc.ServiceDefinition {
  ReadImage: MethodDefinition<_lutex_bot_v1_ReadImageRequest, _lutex_bot_v1_ReadImageResponse, _lutex_bot_v1_ReadImageRequest__Output, _lutex_bot_v1_ReadImageResponse__Output>
}
