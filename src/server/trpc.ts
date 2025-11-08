import { initTRPC } from '@trpc/server';
import superjson from 'superjson';
import type { Context } from './context';
import { config } from '../utils/config';
import { TRPCError } from '@trpc/server';

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.code === 'BAD_REQUEST' && error.cause ? error.cause : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;

// Circuit breaker state per procedure
const circuitBreakerState = new Map<string, { failures: number; lastFailure: number }>();

// Performance tracking middleware with circuit breaker and retry logic
const perfMiddleware = middleware(async ({ next, path, ctx }) => {
  const start = performance.now();
  const perfConfig = config.performance;
  const execConfig = config.execution;

  // Check circuit breaker
  const breakerState = circuitBreakerState.get(path) || { failures: 0, lastFailure: 0 };
  const timeSinceLastFailure = Date.now() - breakerState.lastFailure;
  const resetTimeout = perfConfig.retryDelay * 2; // Reset after 2x retry delay

  if (
    breakerState.failures >= perfConfig.circuitBreakerThreshold &&
    timeSinceLastFailure < resetTimeout
  ) {
    throw new TRPCError({
      code: 'UNAVAILABLE',
      message: `Circuit breaker open for ${path}. Too many consecutive failures.`,
    });
  }

  // Reset circuit breaker if enough time has passed
  if (timeSinceLastFailure >= resetTimeout) {
    breakerState.failures = 0;
  }

  // Retry logic
  let lastError: unknown;
  for (let attempt = 0; attempt <= perfConfig.retryAttempts; attempt++) {
    try {
      const result = await next();
      const duration = performance.now() - start;

      // Reset circuit breaker on success
      breakerState.failures = 0;
      circuitBreakerState.set(path, breakerState);

      // Check latency against execution config
      if (duration > execConfig.alertThreshold) {
        console.error(
          `Procedure ${path} latency ${duration.toFixed(2)}ms exceeds alert threshold ${execConfig.alertThreshold}ms`
        );
      } else if (duration > execConfig.targetLatency) {
        console.warn(
          `Procedure ${path} latency ${duration.toFixed(2)}ms exceeds target ${execConfig.targetLatency}ms`
        );
      }

      return result;
    } catch (error) {
      lastError = error;

      // Don't retry on client errors (4xx)
      if (error instanceof TRPCError) {
        const isClientError =
          error.code === 'BAD_REQUEST' ||
          error.code === 'UNAUTHORIZED' ||
          error.code === 'FORBIDDEN' ||
          error.code === 'NOT_FOUND';

        if (isClientError) {
          throw error;
        }
      }

      // Increment failure count
      breakerState.failures++;
      breakerState.lastFailure = Date.now();
      circuitBreakerState.set(path, breakerState);

      // If not last attempt, wait before retry
      if (attempt < perfConfig.retryAttempts) {
        await new Promise((resolve) => setTimeout(resolve, perfConfig.retryDelay));
      }
    }
  }

  // All retries exhausted
  throw lastError instanceof TRPCError
    ? lastError
    : new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: `Procedure ${path} failed after ${perfConfig.retryAttempts + 1} attempts`,
        cause: lastError,
      });
});

export const trackedProcedure = publicProcedure.use(perfMiddleware);
