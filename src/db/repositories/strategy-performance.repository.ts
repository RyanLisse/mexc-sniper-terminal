import { eq, and } from 'drizzle-orm';
import { db } from '../client';
import { strategyPerformance } from '../schema';

export class StrategyPerformanceRepository {
  async updatePerformance(
    userId: string,
    strategyName: string,
    symbol: string,
    tradeResult: { pnl: number; latency?: number }
  ) {
    const existing = await db.query.strategyPerformance.findFirst({
      where: and(
        eq(strategyPerformance.userId, userId),
        eq(strategyPerformance.strategyName, strategyName),
        eq(strategyPerformance.symbol, symbol)
      ),
    });
    
    if (!existing) {
      return this.createPerformanceRecord(userId, strategyName, symbol, tradeResult);
    }
    
    const isWin = tradeResult.pnl > 0;
    const totalTrades = existing.totalTrades + 1;
    const winningTrades = existing.winningTrades + (isWin ? 1 : 0);
    const losingTrades = existing.losingTrades + (isWin ? 0 : 1);
    const totalPnl = existing.totalPnl + tradeResult.pnl;
    const winRate = (winningTrades / totalTrades) * 100;
    
    const avgWin = isWin
      ? (existing.avgWin * existing.winningTrades + tradeResult.pnl) / winningTrades
      : existing.avgWin;
    
    const avgLoss = !isWin
      ? (existing.avgLoss * existing.losingTrades + Math.abs(tradeResult.pnl)) / losingTrades
      : existing.avgLoss;
    
    const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0;
    
    const avgLatencyMs = tradeResult.latency
      ? ((existing.avgLatencyMs || 0) * existing.totalTrades + tradeResult.latency) / totalTrades
      : existing.avgLatencyMs;
    
    const [updated] = await db
      .update(strategyPerformance)
      .set({
        totalTrades,
        winningTrades,
        losingTrades,
        totalPnl,
        winRate,
        avgWin,
        avgLoss,
        profitFactor,
        avgLatencyMs,
        lastTradeAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(strategyPerformance.id, existing.id))
      .returning();
    
    return updated;
  }
  
  async getPerformance(userId: string, strategyName?: string) {
    if (strategyName) {
      return db
        .select()
        .from(strategyPerformance)
        .where(
          and(
            eq(strategyPerformance.userId, userId),
            eq(strategyPerformance.strategyName, strategyName)
          )
        );
    }
    
    return db
      .select()
      .from(strategyPerformance)
      .where(eq(strategyPerformance.userId, userId));
  }
  
  private async createPerformanceRecord(
    userId: string,
    strategyName: string,
    symbol: string,
    tradeResult: { pnl: number; latency?: number }
  ) {
    const isWin = tradeResult.pnl > 0;
    
    const [record] = await db
      .insert(strategyPerformance)
      .values({
        id: crypto.randomUUID(),
        userId,
        strategyName,
        symbol,
        totalTrades: 1,
        winningTrades: isWin ? 1 : 0,
        losingTrades: isWin ? 0 : 1,
        totalPnl: tradeResult.pnl,
        winRate: isWin ? 100 : 0,
        avgWin: isWin ? tradeResult.pnl : 0,
        avgLoss: !isWin ? Math.abs(tradeResult.pnl) : 0,
        profitFactor: 0,
        avgLatencyMs: tradeResult.latency,
        lastTradeAt: new Date(),
      })
      .returning();
    
    return record;
  }
}
