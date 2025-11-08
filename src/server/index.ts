import { router } from './trpc';
import { marketRouter } from './routers/market';
import { tradingRouter } from './routers/trading';

export const appRouter = router({
  market: marketRouter,
  trading: tradingRouter,
});

export type AppRouter = typeof appRouter;
