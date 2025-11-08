import { eq, and, desc, sql, isNull } from 'drizzle-orm';
import { db } from '../client';
import { orders } from '../schema';
import type { Order, NewOrder } from '../schema';

export class OrdersRepository {
  async createOrder(order: Omit<NewOrder, 'id' | 'createdAt' | 'updatedAt'>) {
    const [newOrder] = await db
      .insert(orders)
      .values({
        id: crypto.randomUUID(),
        ...order,
      })
      .returning();
    
    return newOrder;
  }
  
  async updateOrderStatus(
    orderId: string,
    status: Order['status'],
    updateData: Partial<Order> = {}
  ) {
    const [updated] = await db
      .update(orders)
      .set({
        status,
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();
    
    return updated;
  }
  
  async getOrderHistory(userId: string, symbol?: string, limit = 100) {
    const query = db
      .select()
      .from(orders)
      .where(
        symbol
          ? and(eq(orders.userId, userId), eq(orders.symbol, symbol))
          : eq(orders.userId, userId)
      )
      .orderBy(desc(orders.createdAt))
      .limit(limit);
    
    return query;
  }
  
  async getOpenOrders(userId: string, symbol?: string) {
    return db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          eq(orders.status, 'PENDING'),
          symbol ? eq(orders.symbol, symbol) : undefined
        )
      )
      .orderBy(desc(orders.createdAt));
  }
  
  async getOrderStats(userId: string, timeframe: '24h' | '7d' | '30d' | 'all' = 'all') {
    const since = this.getTimeframeSince(timeframe);
    
    const stats = await db
      .select({
        totalOrders: sql<number>`cast(count(*) as integer)`,
        filledOrders: sql<number>`cast(count(*) filter (where status = 'FILLED') as integer)`,
        cancelledOrders: sql<number>`cast(count(*) filter (where status = 'CANCELLED') as integer)`,
        avgLatency: sql<number>`cast(avg(placement_latency_ms) as real)`,
        p95Latency: sql<number>`cast((
          select placement_latency_ms 
          from orders 
          where user_id = ${userId} 
          and placement_latency_ms is not null
          ${since ? sql`and created_at >= ${since}` : sql``}
          order by placement_latency_ms 
          limit 1 
          offset cast(count(*) * 0.95 as integer)
        ) as real)`,
        p99Latency: sql<number>`cast((
          select placement_latency_ms 
          from orders 
          where user_id = ${userId}
          and placement_latency_ms is not null
          ${since ? sql`and created_at >= ${since}` : sql``}
          order by placement_latency_ms 
          limit 1 
          offset cast(count(*) * 0.99 as integer)
        ) as real)`,
      })
      .from(orders)
      .where(
        and(
          eq(orders.userId, userId),
          since ? sql`created_at >= ${since}` : undefined
        )
      );
    
    return stats[0] || {
      totalOrders: 0,
      filledOrders: 0,
      cancelledOrders: 0,
      avgLatency: null,
      p95Latency: null,
      p99Latency: null,
    };
  }
  
  private getTimeframeSince(timeframe: string): Date | null {
    const now = new Date();
    switch (timeframe) {
      case '24h':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      default:
        return null;
    }
  }
}
