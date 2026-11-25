import { ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * VNThrottlerGuard — ThrottlerGuard mặc định nhưng thông báo lỗi tiếng Việt
 * (dùng qua APP_GUARD thay cho ThrottlerGuard thường)
 * Đồng thời hỗ trợ GraphQL: ThrottlerGuard mặc định chỉ đọc HTTP context,
 * nên với GraphQL req bị undefined → lỗi khi lấy IP.
 */
@Injectable()
export class VNThrottlerGuard extends ThrottlerGuard {
  protected getRequestResponse(context: ExecutionContext): {
    req: Record<string, any>;
    res: Record<string, any>;
  } {
    if (context.getType<string>() === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context).getContext();
      return { req: gqlContext.req ?? {}, res: gqlContext.res ?? {} };
    }
    return super.getRequestResponse(context);
  }

  protected async getTracker(req: Record<string, any>): Promise<string> {
    return (
      req?.ip ||
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      'unknown'
    );
  }

  protected async throwThrottlingException(): Promise<void> {
    throw new HttpException(
      'Bạn thao tác quá nhanh, vui lòng đợi một phút rồi thử lại.',
      429,
    );
  }
}
