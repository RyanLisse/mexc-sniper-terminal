.PHONY: help install dev build test bench lint format clean ci
.DEFAULT_GOAL := help

help: ## Show this help message
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install dependencies with Bun
	bun install
	cp .env.example .env

dev: ## Run in development mode with hot reload
	bun --hot src/app.tsx

build: ## Build for production
	bun build src/app.tsx --outdir dist --target bun

run-paper: ## Run in paper trading mode
	MODE=paper bun src/app.tsx

run-live: ## Run in live trading mode
	@echo "⚠️  WARNING: This will trade with real funds!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		MODE=live bun src/app.tsx; \
	fi

test: ## Run unit tests
	bun test

test-watch: ## Run tests in watch mode
	bun test --watch

test-ui: ## Run tests with UI
	bun test --ui

bench: ## Run performance benchmarks
	bun test bench

typecheck: ## Run TypeScript type checking
	bun tsc --noEmit

lint: ## Run linter
	bun eslint src/

format: ## Format code
	bun prettier --write src/

clean: ## Clean build artifacts and dependencies
	rm -rf dist node_modules .bun

# Database commands
db-migrate: ## Run database migrations
	bun drizzle-kit push:sqlite

db-generate: ## Generate new migration
	bun drizzle-kit generate:sqlite

db-studio: ## Open Drizzle Studio GUI
	bun drizzle-kit studio

db-seed: ## Seed database with test data
	bun run scripts/seed-db.ts

db-backup: ## Backup local database
	@mkdir -p backups
	cp local.db backups/local-$$(date +%Y%m%d-%H%M%S).db
	@echo "✓ Database backed up"

db-reset: ## Reset database (WARNING: Deletes all data)
	@echo "⚠️  WARNING: This will delete all data!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		rm -f local.db && bun db-migrate; \
	fi

# Turso commands
turso-create: ## Create new Turso database
	turso db create mxc-cli --location local

turso-shell: ## Open Turso database shell
	turso db shell mxc-cli

turso-sync: ## Sync local to cloud
	turso db shell mxc-cli < local.db

# Metrics and monitoring
metrics: ## Export Prometheus metrics
	curl http://localhost:9090/metrics

health: ## Check health status
	curl http://localhost:8080/health

# CI/CD
ci: typecheck lint test ## Run CI checks
	@echo "✓ All CI checks passed"

preflight: ## Run preflight checks before live trading
	bun run scripts/preflight-check.ts

# Git worktree management
worktree-create: ## Create feature worktree
	@read -p "Feature name: " feature; \
	git worktree add ../mxc-cli-$$feature feature-$$feature; \
	echo "✓ Worktree created at ../mxc-cli-$$feature"

worktree-list: ## List all worktrees
	git worktree list

worktree-remove: ## Remove a worktree
	@read -p "Worktree path: " path; \
	git worktree remove $$path
