# MEXC CLI - Project Structure

Complete guide to all files in the project.

## 📋 Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Comprehensive project documentation with features, architecture, and deployment guides |
| `QUICKSTART.md` | 5-minute quick start guide to get up and running |
| `CHANGELOG.md` | Version history and planned features |
| `LICENSE` | MIT License |

## ⚙️ Configuration Files

| File | Description |
|------|-------------|
| `package.json` | Node/Bun dependencies and scripts |
| `tsconfig.json` | TypeScript compiler configuration |
| `bunfig.toml` | Bun runtime configuration (WebSocket, hot reload) |
| `vitest.config.ts` | Test runner configuration |
| `drizzle.config.ts` | Database ORM configuration |
| `.env.example` | Environment variables template |
| `.gitignore` | Git ignore patterns |
| `Makefile` | Development workflow automation |

## 🗄️ Database Layer (`src/db/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `schema.ts` | Database schema definition | Users, orders, trades, positions, metrics |
| `client.ts` | Turso/libSQL database client | Connection management |
| `repositories/orders.repository.ts` | Order data access layer | CRUD operations, statistics, latency tracking |
| `repositories/positions.repository.ts` | Position management | P&L calculations, position tracking, daily P&L |
| `repositories/strategy-performance.repository.ts` | Strategy metrics | Win rate, profit factor, Sharpe ratio |
| `repositories/config.repository.ts` | Configuration management | Merge file + database config, caching |

## 🌐 API Layer (`src/server/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `trpc.ts` | tRPC setup and middleware | Performance tracking, error handling |
| `context.ts` | Request context creation | Database, repositories, user ID |
| `index.ts` | Root app router | Combines all routers |
| `routers/market.ts` | Market data endpoints | Ticker, symbols, calendar |
| `routers/trading.ts` | Trading operations | Place/cancel orders, positions, history |

## 🎨 UI Components (`src/components/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `Dashboard.tsx` | Main layout component | 3-panel layout manager |
| `OrderBook.tsx` | Order book visualization | Bid/ask ladder, spread indicator |
| `TradingPanel.tsx` | Trading controls | Buy/sell buttons, keyboard shortcuts |
| `PositionPanel.tsx` | Position tracker | P&L display, position list |

## 🪝 React Hooks (`src/hooks/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `useOrderBook.ts` | Order book data hook | Real-time updates, BBO calculation |
| `useTrading.ts` | Trading operations hook | Optimistic updates, order management |

## 🔧 Utilities (`src/utils/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `trpc.ts` | tRPC client setup | React hooks, batch linking |
| `config.ts` | Configuration loader | Zod validation, env overrides, singleton instance |

## 📊 Types (`src/types/`)

| File | Description | Key Features |
|------|-------------|--------------|
| `index.ts` | TypeScript type definitions | Order types, market data, metrics |

## 🚀 Entry Point

| File | Description | Key Features |
|------|-------------|--------------|
| `src/app.tsx` | Main application entry | Query client setup, UI rendering |

## 📜 Scripts (`scripts/`)

| File | Description | Purpose |
|------|-------------|---------|
| `seed-db.ts` | Database seeding script | Create sample data for testing |
| `preflight-check.ts` | Pre-deployment validation | Verify configuration and connectivity |

## 📁 Configuration (`config/`)

| File | Description | Purpose |
|------|-------------|---------|
| `trading.json` | Trading strategy settings | Position limits, stop loss, take profit, symbols |
| `execution.json` | Order execution settings | Order type, time in force, latency thresholds |
| `monitoring.json` | Monitoring settings | Ports, log levels, metrics persistence |
| `performance.json` | Performance settings | Circuit breakers, retry logic |

## 🏗️ Directory Structure

```
mxc-cli/
├── 📄 Documentation & Config
│   ├── README.md
│   ├── QUICKSTART.md
│   ├── CHANGELOG.md
│   ├── LICENSE
│   ├── package.json
│   ├── tsconfig.json
│   ├── bunfig.toml
│   ├── vitest.config.ts
│   ├── drizzle.config.ts
│   ├── Makefile
│   ├── .env.example
│   └── .gitignore
│
├── 📂 config/
│   ├── trading.json
│   ├── execution.json
│   ├── monitoring.json
│   └── performance.json
│
├── 📂 scripts/
│   ├── seed-db.ts
│   └── preflight-check.ts
│
├── 📂 src/
│   ├── app.tsx                                    [Entry Point]
│   │
│   ├── 📂 components/                             [UI Layer]
│   │   ├── Dashboard.tsx
│   │   ├── OrderBook.tsx
│   │   ├── TradingPanel.tsx
│   │   └── PositionPanel.tsx
│   │
│   ├── 📂 hooks/                                  [React Hooks]
│   │   ├── useOrderBook.ts
│   │   └── useTrading.ts
│   │
│   ├── 📂 server/                                 [API Layer]
│   │   ├── trpc.ts
│   │   ├── context.ts
│   │   ├── index.ts
│   │   └── routers/
│   │       ├── market.ts
│   │       └── trading.ts
│   │
│   ├── 📂 db/                                     [Database]
│   │   ├── schema.ts
│   │   ├── client.ts
│   │   └── repositories/
│   │       ├── orders.repository.ts
│   │       ├── positions.repository.ts
│   │       └── strategy-performance.repository.ts
│   │
│   ├── 📂 types/                                  [Types]
│   │   └── index.ts
│   │
│   └── 📂 utils/                                  [Utilities]
│       └── trpc.ts
│
└── 📂 tests/
    ├── unit/
    ├── integration/
    └── benchmarks/
```

## 🔄 Data Flow

```
User Input (Keyboard)
    ↓
OrderBook.tsx, TradingPanel.tsx         [React Components]
    ↓
useOrderBook(), useTrading()            [Custom Hooks]
    ↓
trpc.market.getTicker.useQuery()        [TanStack Query]
trpc.trading.placeOrder.useMutation()
    ↓
marketRouter, tradingRouter             [tRPC Routers]
    ↓
OrdersRepository                        [Data Access Layer]
PositionsRepository
    ↓
Drizzle ORM                             [ORM]
    ↓
Turso/SQLite                            [Database]
    ↓
MEXC API                                [Exchange]
```

## 🎯 Key Features by File

### Performance Optimization
- `bunfig.toml` - WebSocket performance tuning
- `src/hooks/useTrading.ts` - Optimistic updates
- `src/db/repositories/orders.repository.ts` - Latency tracking

### Type Safety
- `tsconfig.json` - Strict TypeScript mode
- `src/server/trpc.ts` - End-to-end type safety
- `src/types/index.ts` - Shared type definitions

### Developer Experience
- `Makefile` - One-command operations
- `vitest.config.ts` - Fast test runner
- `drizzle.config.ts` - Database GUI

### Production Ready
- `scripts/preflight-check.ts` - Deployment validation
- `src/db/schema.ts` - Comprehensive data model
- `config/*.json` - Modular configuration files
- `src/utils/config.ts` - Type-safe config loading with validation
- `src/db/repositories/config.repository.ts` - Database config merge

## 📝 Notes

### Files to Customize

1. **Environment**: `.env` (copy from `.env.example`)
2. **Trading Config**: `config/trading.json` (or database for per-symbol settings)
3. **Execution Config**: `config/execution.json`
4. **Performance Config**: `config/performance.json`
5. **Database Schema**: `src/db/schema.ts` (if adding features)
6. **UI Layout**: `src/components/Dashboard.tsx`

### Files to Leave As-Is

1. **Core Setup**: `tsconfig.json`, `bunfig.toml`, `vitest.config.ts`
2. **tRPC Config**: `src/server/trpc.ts`
3. **Database Client**: `src/db/client.ts`

### Where to Add Features

| Feature Type | Location |
|--------------|----------|
| New UI Component | `src/components/` |
| New Data Hook | `src/hooks/` |
| New API Endpoint | `src/server/routers/` |
| New Database Table | `src/db/schema.ts` |
| New Repository | `src/db/repositories/` |
| New Strategy | Create `src/core/strategies/` |
| New Service | Create `src/services/` |

## 🚦 Getting Started

1. Start with `QUICKSTART.md`
2. Read `README.md` for full documentation
3. Check `src/app.tsx` to understand entry point
4. Review `src/components/Dashboard.tsx` for UI structure
5. Examine `src/hooks/useTrading.ts` for data flow
6. Look at `src/db/schema.ts` for data model

## 🔍 Finding Things

**Need to change trading limits?**
→ `config/trading.json` (or database `trading_config` table for per-symbol overrides)

**Want to add a new API endpoint?**
→ `src/server/routers/trading.ts`

**Adding a new UI panel?**
→ `src/components/` + update `Dashboard.tsx`

**Need to track more metrics?**
→ `src/db/schema.ts` + create migration

**Want to modify order book display?**
→ `src/components/OrderBook.tsx`

**Need to change database connection?**
→ `.env` or `drizzle.config.ts`

---

This structure provides a solid foundation for a production-ready trading bot with room to grow!
