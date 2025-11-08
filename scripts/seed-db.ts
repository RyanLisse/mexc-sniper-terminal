#!/usr/bin/env bun
import { db } from '../src/db/client';
import { users, tradingConfig, orders, positions } from '../src/db/schema';
import { config } from '../src/utils/config';

async function seed() {
  console.log('🌱 Seeding database...');
  
  try {
    // Create default user
    const [user] = await db.insert(users).values({
      id: 'default-user',
      mexcApiKey: 'encrypted-key-here',
      mexcSecretKey: 'encrypted-secret-here',
    }).returning();
    
    console.log('✓ Created default user');
    
    // Create trading configs for each default symbol using config values
    for (const symbol of config.trading.defaultSymbols) {
      await db.insert(tradingConfig).values({
        id: crypto.randomUUID(),
        userId: user.id,
        symbol,
        maxPositionSize: config.trading.maxPositionSize,
        maxDailyLoss: config.trading.maxDailyLoss,
        stopLossPercent: config.trading.stopLossPercent,
        takeProfitPercent: config.trading.takeProfitPercent,
        enabled: true,
      });
    }
    
    console.log(`✓ Created trading configs for ${config.trading.defaultSymbols.length} symbols`);
    
    // Create some sample orders
    const sampleOrders = [
      {
        id: crypto.randomUUID(),
        userId: user.id,
        orderId: 'ORDER-001',
        symbol: 'BTCUSDT',
        side: 'BUY' as const,
        type: 'MARKET' as const,
        status: 'FILLED' as const,
        quantity: 0.01,
        executedQuantity: 0.01,
        executedPrice: 50000,
        placementLatencyMs: 45,
        filledAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        userId: user.id,
        orderId: 'ORDER-002',
        symbol: 'BTCUSDT',
        side: 'SELL' as const,
        type: 'LIMIT' as const,
        status: 'PENDING' as const,
        quantity: 0.01,
        price: 51000,
        executedQuantity: 0,
        placementLatencyMs: 38,
      },
    ];
    
    await db.insert(orders).values(sampleOrders);
    console.log('✓ Created sample orders');
    
    // Create a sample position
    await db.insert(positions).values({
      id: crypto.randomUUID(),
      userId: user.id,
      symbol: 'BTCUSDT',
      side: 'LONG',
      entryPrice: 50000,
      quantity: 0.01,
      currentPrice: 50500,
      unrealizedPnl: 5,
      openedAt: new Date(),
    });
    
    console.log('✓ Created sample position');
    
    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
