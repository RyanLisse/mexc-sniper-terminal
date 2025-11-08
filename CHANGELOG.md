# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-11-08

### Added
- Initial release of MEXC CLI trading bot
- OpenTUI-based terminal interface with React components
- Turso (libSQL) database integration for order and position tracking
- tRPC API layer with full TypeScript support
- TanStack Query for optimal data fetching and caching
- Real-time order book visualization
- Position tracking with P&L calculations
- Order history and performance metrics
- Strategy performance tracking
- Database migrations with Drizzle ORM
- Comprehensive test suite
- Performance benchmarks
- Makefile with development workflow commands
- Preflight check system for production deployment
- Paper trading mode for safe testing
- Database seeding scripts
- Comprehensive documentation

### Features
- Sub-50ms order placement target
- Optimistic UI updates
- Type-safe API calls
- Local-first database with cloud sync support
- Real-time market data integration
- Performance monitoring and metrics
- Keyboard-driven interface
- Multi-panel dashboard layout

### Developer Experience
- Hot reload in development mode
- TypeScript with strict mode
- ESLint and Prettier configuration
- Vitest for testing
- Drizzle Studio for database management
- Git worktree support
- CI/CD ready

## [Unreleased]

### Planned
- MEXC WebSocket integration
- Live order book data
- Strategy backtesting engine
- Advanced risk management
- Multi-symbol support
- Alert system
- Mobile companion app
- Web dashboard

---

For more details, see the [README](README.md).
