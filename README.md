# MEXC CLI - High-Performance Cryptocurrency Trading Bot

A production-ready terminal-based trading bot for MEXC exchange with real-time market data, order management, and comprehensive performance tracking.

## Features

- 🚀 **High Performance**: Sub-50ms order execution using Bun runtime
- 📊 **Real-time Data**: WebSocket-based market data with <10ms latency
- 💾 **Local-First Database**: Turso (libSQL) for zero-latency reads
- 🎯 **Type-Safe**: End-to-end TypeScript with tRPC and Drizzle ORM
- 📈 **Performance Tracking**: Comprehensive metrics and P&L calculations
- 🎨 **Terminal UI**: Beautiful OpenTUI interface with React components
- 🧪 **Well-Tested**: Unit tests, integration tests, and benchmarks

## Technology Stack

- **Runtime**: Bun (4x faster than Node.js)
- **UI**: OpenTUI + React
- **Database**: Turso (libSQL/SQLite)
- **ORM**: Drizzle ORM
- **API Layer**: tRPC
- **State Management**: TanStack Query + Jotai
- **Testing**: Vitest
- **Language**: TypeScript

## Prerequisites

- [Bun](https://bun.sh) >= 1.0.0
- [Turso CLI](https://docs.turso.tech/cli/introduction) (optional, for cloud sync)
- MEXC API credentials

## Quick Start

### 1. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd mxc-cli

# Install dependencies
make install

# Or manually:
bun install
cp .env.example .env
```

### 2. Configuration

Edit `.env` with your MEXC API credentials:

```bash
MEXC_API_KEY=your_api_key_here
MEXC_SECRET_KEY=your_secret_key_here
TRADING_MODE=paper  # Use 'paper' for testing, 'live' for real trading
```

### 3. Database Setup

```bash
# Run migrations
make db-migrate

# Open database GUI (optional)
make db-studio
```

### 4. Run the Bot

```bash
# Development mode (with hot reload)
make dev

# Paper trading mode (recommended for testing)
make run-paper

# Live trading mode (WARNING: Real money!)
make run-live
```

## Project Structure

```
mxc-cli/
├── src/
│   ├── app.tsx                 # Main application entry
│   ├── components/             # React TUI components
│   │   ├── Dashboard.tsx
│   │   ├── OrderBook.tsx
│   │   ├── TradingPanel.tsx
│   │   └── PositionPanel.tsx
│   ├── hooks/                  # Custom React hooks
│   │   ├── useOrderBook.ts
│   │   ├── useTrading.ts
│   │   └── usePositions.ts
│   ├── server/                 # tRPC server
│   │   ├── trpc.ts
│   │   ├── context.ts
│   │   └── routers/
│   │       ├── market.ts
│   │       └── trading.ts
│   ├── db/                     # Database layer
│   │   ├── schema.ts
│   │   ├── client.ts
│   │   └── repositories/
│   ├── services/               # Business logic
│   └── utils/                  # Utilities
├── tests/                      # Test files
├── config/                     # Configuration files
└── scripts/                    # Utility scripts
```

## Available Commands

### Development
- `make dev` - Run in development mode with hot reload
- `make build` - Build for production
- `make test` - Run all tests
- `make test-watch` - Run tests in watch mode
- `make bench` - Run performance benchmarks
- `make typecheck` - Run TypeScript type checking
- `make lint` - Run ESLint
- `make format` - Format code with Prettier

### Database
- `make db-migrate` - Run database migrations
- `make db-generate` - Generate new migration
- `make db-studio` - Open Drizzle Studio GUI
- `make db-seed` - Seed database with test data
- `make db-backup` - Backup local database
- `make db-reset` - Reset database (deletes all data)

### Trading
- `make run-paper` - Run in paper trading mode
- `make run-live` - Run in live trading mode (requires confirmation)
- `make preflight` - Run preflight checks before live trading

### Monitoring
- `make metrics` - View Prometheus metrics
- `make health` - Check health status

## Architecture

### Database Schema

The application uses a comprehensive schema for tracking:

- **Users**: API credentials (encrypted)
- **Orders**: Complete order history with latency tracking
- **Trades**: Individual trade executions
- **Positions**: Open and closed positions with P&L
- **Strategy Performance**: Per-strategy metrics and statistics
- **Market Snapshots**: Historical market data for backtesting
- **Performance Metrics**: System performance tracking

### tRPC API

The application uses tRPC for type-safe API communication:

```typescript
// Example: Place an order
const { mutate: placeOrder } = trpc.trading.placeOrder.useMutation();

placeOrder({
  symbol: 'BTCUSDT',
  side: 'BUY',
  type: 'MARKET',
  quantity: 0.01,
});
```

### React Best Practices

The codebase follows React best practices:

- ✅ **No unnecessary useEffect** - Use TanStack Query for data fetching
- ✅ **Derived state with useMemo** - No manual state synchronization
- ✅ **Optimistic updates** - Instant UI feedback
- ✅ **Type-safe queries** - Full TypeScript inference

## Performance Targets

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Order Placement | <50ms | >100ms |
| WebSocket Latency | <10ms | >50ms |
| OrderBook Update | <5ms | >10ms |
| Memory Usage | <512MB | >1GB |

## Testing

```bash
# Run all tests
bun test

# Run tests in watch mode
bun test --watch

# Run tests with UI
bun test --ui

# Run benchmarks
bun test bench

# Generate coverage report
bun test --coverage
```

## Deployment

### Local Deployment

```bash
# Build the application
make build

# Run in production mode
bun dist/app.js
```

### With Turso Cloud Sync

```bash
# Create a Turso database
turso db create mxc-cli-prod --location ams

# Get credentials
turso db show mxc-cli-prod --url
turso db tokens create mxc-cli-prod

# Update .env with Turso credentials
TURSO_DATABASE_URL=libsql://...
TURSO_AUTH_TOKEN=...

# Sync local to cloud
make turso-sync
```

## Security

- API keys are encrypted in the database
- Never commit `.env` or `*.key` files
- Use IP whitelisting on MEXC account
- Enable 2FA on MEXC account
- Start with paper trading mode
- Set reasonable position limits

## Troubleshooting

### Database Issues

```bash
# Reset database
make db-reset

# Backup before resetting
make db-backup
```

### Connection Issues

Check your MEXC API credentials and network connection. Ensure your IP is whitelisted on MEXC.

### Performance Issues

Check system metrics:
```bash
make metrics
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Add tests
4. Run `make ci` to ensure all checks pass
5. Submit a pull request

## License

MIT

## Disclaimer

This software is for educational purposes only. Use at your own risk. The authors are not responsible for any financial losses incurred through the use of this software.

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Bun, React, and TypeScript
