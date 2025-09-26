# Elevator System Simulation — NestJS + React (RTK Query, RHF, MUI)

A challenge solution that implements a simulated multi-elevator system with:
- **Backend:** NestJS (TypeScript), Onion-ish architecture (domain → application → interface), WebSockets for realtime, REST for commands, **Swagger API documentation**, **Helmet security**, Jest unit tests, validation, and a simple concurrency guard.
- **Frontend:** React + Vite + TypeScript, **RTK Query** for data access, **react-hook-form** for validation, **Material UI** for UI, and **socket.io** for realtime updates (integrated into RTK Query cache via `onCacheEntryAdded`).

> ✅ Designed to scale to variable number of elevators and floors; supports hall calls and car calls; shows elevator positions and directions in real-time.

---

## Tech Choices & Rationale

- **NestJS** for a structured backend with dependency injection, modules, pipes, and first-class WebSockets.
- **Onion architecture**-inspired layering: `domain` (pure logic) → `application` (use cases, simulation loop, scheduling, orchestration) → `interfaces` (controllers, WS gateway). Enables testing core logic without framework.
- **Scheduler ("Nearest Feasible Car")** that estimates time-to-serve for each elevator considering direction, current queue, and door cycles; hall calls are assigned optimally.
- **Concurrency** with a simple `async-mutex` guard so REST + tick-loop cannot corrupt shared state.
- **Helmet** for security headers (CSP, HSTS, X-Frame-Options, etc.) protecting against common web vulnerabilities.
- **RTK Query** for clean API layer; **socket.io** integrates via `onCacheEntryAdded` to stream state updates and patch the RTK cache.
- **react-hook-form** (+ Zod) for declarative validation; **Material UI** for fast, accessible UI.
- **Jest unit tests** for the scheduler and system steps.

---

## Features Overview

- Multiple elevators, configurable floors.
- Handles **hall calls** (up/down on a floor) and **car calls** (inside elevator selecting floor).
- Movement simulation with door open/close/dwell timing.
- Realtime building visualization and elevator status.
- REST endpoints for commands; WebSocket pushes for state.
- **Security headers** via Helmet protecting against XSS, clickjacking, and other attacks.
- Works with **Docker Compose** or plain Node.

---

## Quick Start

### Using Docker Compose (recommended)

```bash
docker compose up --build
```

- Backend: http://localhost:3000
- Frontend: http://localhost:5173
- Swagger API docs: http://localhost:3000/api/docs

### Local (Node 20+)

1. **Backend**

```bash
cd backend
npm i
npm run dev
```

2. **Frontend**

```bash
cd ../frontend
npm i
npm run dev
```

Open http://localhost:5173

### Monorepo (with shared types)

This project uses npm workspaces to manage shared types between backend and frontend:

```bash
# Install all dependencies (root + workspaces)
npm install

# Build shared types first (required for other packages)
npm run build:shared

# Build all packages
npm run build

# Build specific packages
npm run build:backend
npm run build:frontend

# Development
npm run dev:shared    # Watch mode for shared types
npm run dev:backend   # Backend development server
npm run dev:frontend  # Frontend development server
```

### Tests (backend)

```bash
cd backend
npm run test
```

---

## API

### REST Endpoints

- `GET /api/system/state` — current snapshot of the system.
- `POST /api/requests/hall` — body: `{ floor: number, direction: 'up'|'down' }`
- `POST /api/requests/car` — body: `{ elevatorId: string, floor: number }`
- `POST /api/system/config` — body: `{ floors: number, elevators: number }` (resets system)

### Swagger Documentation

Interactive API documentation is available at `/api/docs` when the backend is running:
- Local: http://localhost:3000/api/docs
- Docker: http://localhost:3000/api/docs

The Swagger UI provides:
- Complete API documentation with examples
- Interactive endpoint testing
- Request/response schemas
- Authentication details (if applicable)

### WebSocket (socket.io)

Connects to root (`ws://localhost:3000`).
- Event `state` — full snapshot payload.

---

## Architecture

```
backend/
  src/
    domain/         # Pure domain: Elevator, Scheduler, types (re-exports from shared)
    application/    # System service, simulation loop, DTOs, constants
    interfaces/     # REST controllers, WS gateway
    main.ts, app.module.ts
frontend/
  src/
    app/            # store, providers
    api/            # RTK Query slice + socket integration (uses shared types)
    pages/          # Home page
    widgets/        # BuildingView, etc.
    entities/       # ElevatorView card
    features/       # Forms (RHF + MUI)
shared/
  src/
    types.ts        # Common types shared between backend and frontend
    index.ts        # Main exports
```

Key backend flow:
- REST `hall` / `car` calls → `SystemService` adds requests under a mutex and potentially re-dispatches.
- Tick loop advances elevators: move per floor, open/close doors, dwell, pop stops.
- Each tick emits `state` via WebSocket.

---

## Notes & Tradeoffs

- The scheduler uses an estimated time-to-serve heuristic, not an optimal global solver. It scales well and is commonly used in real systems.
- State broadcasts use full snapshots for simplicity; could be changed to deltas if needed.
- Frontend displays a simplified visualization not to scale; CSS transform animates elevators per floor height.
- For “production” we’d add persistence, retries for socket, E2E tests, and more sophisticated logging/metrics.
