# MEXC CLI - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

1. **Install Bun** (if not already installed):
```bash
curl -fsSL https://bun.sh/install | bash
```

2. **Get MEXC API Credentials**:
   - Go to https://www.mexc.com
   - Create account or login
   - Navigate to API Management
   - Create new API key (enable spot trading)
   - Save your API Key and Secret Key

## Installation

```bash
# Extract the zip file
unzip mxc-cli.zip
cd mxc-cli

# Install dependencies
bun install

# Copy environment template
cp .env.example .env
```

## Configuration

Edit `.env` file:

```bash
# Required - Your MEXC API credentials
MEXC_API_KEY=your_api_key_here
MEXC_SECRET_KEY=your_secret_key_here

# Start in paper trading mode (safe!)
TRADING_MODE=paper
```

## Database Setup

```bash
# Initialize database
bun drizzle-kit push:sqlite

# Seed with sample data (optional)
bun run scripts/seed-db.ts
```

## Run the Application

### Paper Trading (Recommended for First Run)

```bash
bun --hot src/app.tsx
```

Or with make:

```bash
make dev
```

### What You'll See

The terminal UI will display three panels:

1. **Left Panel** - Order Book
   - Real-time bid/ask prices
   - Market depth visualization
   - Spread indicator

2. **Middle Panel** - Positions
   - Open positions
   - P&L tracking (realized/unrealized)
   - Position details

3. **Right Panel** - Trading Controls
   - Quick buy/sell buttons
   - Open orders list
   - Order execution metrics

## Keyboard Shortcuts

- **B** - Market Buy
- **S** - Market Sell  
- **C** - Cancel All Orders
- **Q** - Quit Application
- **TAB** - Switch Panel Focus
- **↑/↓** - Adjust quantity

## Next Steps

### 1. Test Paper Trading

```bash
# Run in paper mode
make run-paper
```

Place some test orders using the **B** and **S** keys. Verify everything works as expected.

### 2. Check Order History

```bash
# Open database GUI
make db-studio
```

Navigate to the `orders` table to see your order history with latency metrics.

### 3. Review Performance

Check the trading panel for:
- Order placement latency
- Fill rates
- P&L performance

### 4. Configure Strategies

Edit the config files in `config/` directory:

**Trading Settings** (`config/trading.json`):
```json
{
  "mode": "paper",
  "maxPositionSize": 100,
  "maxDailyLoss": 50,
  "stopLossPercent": 2,
  "takeProfitPercent": 5,
  "defaultSymbols": ["BTCUSDT", "ETHUSDT"]
}
```

**Execution Settings** (`config/execution.json`):
```json
{
  "orderType": "LIMIT_MAKER",
  "timeInForce": "GTC",
  "targetLatency": 50,
  "alertThreshold": 100
}
```

**Performance Settings** (`config/performance.json`):
```json
{
  "circuitBreakerThreshold": 5,
  "retryAttempts": 3,
  "retryDelay": 1000
}
```

**Note**: Database values in `trading_config` table take precedence over file config. Use the database for per-symbol overrides.

### 5. Before Going Live

Run preflight checks:

```bash
make preflight
```

This will verify:
- ✅ API credentials are set
- ✅ Database connection works
- ✅ Sufficient disk space
- ✅ Network connectivity

### 6. Live Trading (Only When Ready!)

```bash
make run-live
```

**WARNING**: This trades with real money. Start with small positions!

## Troubleshooting

### "Module not found" errors

```bash
# Reinstall dependencies
rm -rf node_modules
bun install
```

### Database errors

```bash
# Reset database
make db-reset
```

### API connection issues

1. Verify API credentials in `.env`
2. Check IP whitelist on MEXC account
3. Ensure API key has spot trading enabled

### Performance issues

```bash
# Check metrics
make metrics

# View logs
tail -f logs/mxc-cli.log
```

## Development Workflow

```bash
# Run tests
bun test

# Watch mode
bun test --watch

# Run benchmarks
bun test bench

# Type checking
bun tsc --noEmit

# Lint code
bun eslint src/

# Format code
bun prettier --write src/
```

## Database Management

```bash
# View database in GUI
make db-studio

# Backup database
make db-backup

# Generate new migration
make db-generate

# Apply migrations
make db-migrate
```

## Useful Commands

```bash
# View all available commands
make help

# Check health status
make health

# View metrics
make metrics

# Clean build artifacts
make clean
```

## Getting Help

1. Check the full [README.md](README.md)
2. Review [CHANGELOG.md](CHANGELOG.md) for features
3. Open an issue on GitHub
4. Check MEXC API documentation

## Safety Tips

1. ✅ **Always start in paper trading mode**
2. ✅ **Use IP whitelisting on MEXC**
3. ✅ **Enable 2FA on your account**
4. ✅ **Set conservative position limits**
5. ✅ **Monitor performance metrics**
6. ✅ **Keep API keys secure**
7. ✅ **Run preflight checks before live trading**
8. ✅ **Backup database regularly**

## Architecture Overview

```
User Input (Keyboard)
    ↓
React Components (OpenTUI)
    ↓
Custom Hooks (useTrading, useOrderBook)
    ↓
TanStack Query (Caching & State)
    ↓
tRPC API (Type-safe)
    ↓
Repositories (Database Access)
    ↓
Turso/SQLite (Local DB)
    ↓
MEXC API (Exchange)
```

## What's Next?

- [ ] Integrate real MEXC WebSocket for live data
- [ ] Add strategy backtesting engine
- [ ] Implement advanced risk management
- [ ] Add multi-symbol support
- [ ] Create alert system
- [ ] Build web dashboard

---

**Happy Trading! 🚀**

Remember: Always test thoroughly in paper mode before risking real capital.
