import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';

const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';

export const IdempotencyKey = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const idempotencyKey = request.headers[IDEMPOTENCY_KEY_HEADER];

    if (!idempotencyKey) {
      throw new BadRequestException('Idempotency-Key header is required');
    }

    return idempotencyKey;
  },
);

