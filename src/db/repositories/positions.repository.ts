import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '../client';
import { positions } from '../schema';
import type { Position } from '../schema';

export class PositionsRepository {
  async openPosition(
    userId: string,
    symbol: string,
    side: 'LONG' | 'SHORT',
    entryPrice: number,
    quantity: number
  ) {
    const [position] = await db
      .insert(positions)
      .values({
        id: crypto.randomUUID(),
        userId,
        symbol,
        side,
        entryPrice,
        quantity,
        currentPrice: entryPrice,
        unrealizedPnl: 0,
        openedAt: new Date(),
      })
      .returning();
    
    return position;
  }
  
  async updatePosition(positionId: string, currentPrice: number) {
    const position = await db.query.positions.findFirst({
      where: eq(positions.id, positionId),
    });
    
    if (!position) {
      throw new Error('Position not found');
    }
    
    const unrealizedPnl = this.calculateUnrealizedPnl(
      position.entryPrice,
      currentPrice,
      position.quantity,
      position.side
    );
    
    const [updated] = await db
      .update(positions)
      .set({
        currentPrice,
        unrealizedPnl,
        updatedAt: new Date(),
      })
      .where(eq(positions.id, positionId))
      .returning();
    
    return updated;
  }
  
  async closePosition(positionId: string, exitPrice: number) {
    const position = await db.query.positions.findFirst({
      where: eq(positions.id, positionId),
    });
    
    if (!position) {
      throw new Error('Position not found');
    }
    
    const realizedPnl = this.calculateRealizedPnl(
      position.entryPrice,
      exitPrice,
      position.quantity,
      position.side
    );
    
    const [closed] = await db
      .update(positions)
      .set({
        currentPrice: exitPrice,
        unrealizedPnl: 0,
        realizedPnl,
        closedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(positions.id, positionId))
      .returning();
    
    return closed;
  }
  
  async getOpenPositions(userId: string, symbol?: string) {
    return db
      .select()
      .from(positions)
      .where(
        and(
          eq(positions.userId, userId),
          isNull(positions.closedAt),
          symbol ? eq(positions.symbol, symbol) : undefined
        )
      );
  }
  
  async getTotalPnl(userId: string, symbol?: string) {
    const result = await db
      .select({
        totalRealized: sql<number>`cast(coalesce(sum(realized_pnl), 0) as real)`,
        totalUnrealized: sql<number>`cast(coalesce(sum(unrealized_pnl), 0) as real)`,
      })
      .from(positions)
      .where(
        and(
          eq(positions.userId, userId),
          symbol ? eq(positions.symbol, symbol) : undefined
        )
      );
    
    const { totalRealized, totalUnrealized } = result[0] || { totalRealized: 0, totalUnrealized: 0 };
    
    return {
      realized: totalRealized,
      unrealized: totalUnrealized,
      total: totalRealized + totalUnrealized,
    };
  }

  /**
   * Get daily P&L for a user (realized + unrealized for current day)
   * Used for maxDailyLoss validation
   */
  async getDailyPnl(userId: string, symbol?: string): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const startOfDayTimestamp = Math.floor(startOfDay.getTime() / 1000);

    // Get realized P&L from closed positions today
    const realizedResult = await db
      .select({
        totalRealized: sql<number>`cast(coalesce(sum(realized_pnl), 0) as real)`,
      })
      .from(positions)
      .where(
        and(
          eq(positions.userId, userId),
          symbol ? eq(positions.symbol, symbol) : undefined,
          sql`closed_at IS NOT NULL`,
          sql`closed_at >= ${startOfDayTimestamp}`
        )
      );

    // Get unrealized P&L from open positions (all open positions contribute to daily P&L)
    const unrealizedResult = await db
      .select({
        totalUnrealized: sql<number>`cast(coalesce(sum(unrealized_pnl), 0) as real)`,
      })
      .from(positions)
      .where(
        and(
          eq(positions.userId, userId),
          symbol ? eq(positions.symbol, symbol) : undefined,
          sql`closed_at IS NULL`
        )
      );

    const realized = realizedResult[0]?.totalRealized || 0;
    const unrealized = unrealizedResult[0]?.totalUnrealized || 0;

    return realized + unrealized;
  }
  
  private calculateUnrealizedPnl(
    entryPrice: number,
    currentPrice: number,
    quantity: number,
    side: 'LONG' | 'SHORT'
  ): number {
    const priceDiff = side === 'LONG'
      ? currentPrice - entryPrice
      : entryPrice - currentPrice;
    
    return priceDiff * quantity;
  }
  
  private calculateRealizedPnl(
    entryPrice: number,
    exitPrice: number,
    quantity: number,
    side: 'LONG' | 'SHORT'
  ): number {
    return this.calculateUnrealizedPnl(entryPrice, exitPrice, quantity, side);
  }
}
