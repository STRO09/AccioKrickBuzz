# Backend Architecture (`server/`)

This document describes the existing Express 5, Mongoose, Redis, and real-time socket backend in `server/` as implemented in the codebase.

## 1. Runtime & Entry Points

- **Runtime:** Node.js (ESM, `"type": "module"` in `package.json`)
- **HTTP & Middleware (`src/app.js`):**
  - Configures `cors` using `env.CORS_ORIGINS` (comma-separated, `credentials: true`).
  - Parses JSON and URL-encoded bodies (`express.json()`, `express.urlencoded({ extended: true })`).
  - Attaches `requestId` middleware (`src/middleware/requestId.middleware.js`).
  - Mounts all HTTP routes under `/api` (`src/routes/index.routes.js`).
  - Registers global `errorMiddleware` (`src/middleware/error.middleware.js`) last.
- **Bootstrap (`src/server.js`):**
  1. Connects to MongoDB via `connectDB()` (`src/config/db.config.js`).
  2. Creates the Node `http.Server` wrapping `app`.
  3. Initializes the socket server (`initializeSockets(server, handleMatchConnection)`).
  4. Listens on `env.PORT` (default `3000`).
  5. Calls `matchService.boot()` to resume live matches and start the 1-second upcoming-match scheduler.

### NPM Scripts (`server/package.json`)
- `npm start` — `node src/server.js`
- `npm run dev` — `nodemon src/server.js`
- `npm run seed` — `node src/db/mongoose/seed.js`
- `npm run seed:admin` — `node src/db/mongoose/seedAdmin.js`
- `npm run watch` — `node src/watch.js`

---

## 2. Configuration (`src/config/`)

- **`env.js`:** Loads `.env` via `dotenv`. Requires `AUTH_STRATEGY` and `JWT_SECRET`. Provides defaults for:
  - `PORT` (`3000`), `NODE_ENV` (`"development"`), `CORS_ORIGINS` (`"http://localhost:3000"`)
  - `JWT_EXPIRES_IN` (`"15m"`)
  - `ACCESS_TOKEN_TRANSPORT` (`"bearer"`), `ACCESS_TOKEN_COOKIE_NAME` (`"accessToken"`)
  - `SOCKET_PROVIDER` (`"socketio"`), `DB_DRIVER` (`"mongo"`), `MONGO_URI`
  - `CACHE_PROVIDER` (`"redis"`), `REDIS_HOST` (`"127.0.0.1"`), `REDIS_PORT` (`6379`), `REDIS_PASSWORD`, `REDIS_DATABASE` (`0`)
- **`simulation.config.js`:**
  - Default timings: `intervalMs: 2000` (2s between deliveries), `breakMs: 30_000` (30s innings break).
  - Match override for `"demo"`: `breakMs: 0` (immediate innings transition).

---

## 3. HTTP API Routes (`src/routes/`)

Mounted at `/api`:

| Prefix | Router | Endpoints | Middleware |
|---|---|---|---|
| `/api/health` | `health.routes.js` | `GET /`, `GET /metrics` (Prometheus via `prom-client`) | — |
| `/api/auth` | `auth.routes.js` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout` | `validate(registerSchema \| loginSchema)` on register/login; `authenticate` on logout |

*(Note: Email verification and `logout-all` routes are present as commented-out placeholders in `auth.routes.js`.)*

---

## 4. Authentication & Transport (`src/auth/`)

- **Strategies (`src/auth/strategies/`):**
  - `jwt` (`jwt.strategy.js`) — stateless JWT access tokens.
  - `jwt-refresh` (`jwt-refresh.strategy.js`) — JWT with refresh token support.
- **Transports (`src/auth/transports/`):**
  - `bearer.transport.js` — `Authorization: Bearer <token>` header.
  - `cookie.transport.js` — HTTP cookies for access/refresh tokens.
- **Providers (`src/auth/providers/`):** `password.provider.js`, `oauth.provider.js`, `passkey.provider.js`.

---

## 5. Data Models (`src/db/mongoose/models/`)

Accessed through repository abstractions in `src/db/provider.js` and `src/db/mongoose/repositories/`:

| Model | Collection / Purpose | Key Fields & Indexes |
|---|---|---|
| `Match` | Match lifecycle & resumable innings snapshot | `_id: String` (supports `"demo"`), `teamA`, `teamB`, `status` (`upcoming \| live \| completed`), `paused`, `gameNo`, `state` (`inningsStateSchema`: `innings`, `runs`, `wickets`, `legalBalls`, `target`, `striker`, `nonStriker`, `bowler`, `lastBowler`, `nextBatter`, `batters[]`, `bowlers[]`), `lastSeq`, `firstInnings`, `resumeAt`, `scheduledAt`, `result` |
| `Ball` | Immutable ball-by-ball delivery log | `matchId`, `seq` (monotonic, never resets), `gameNo`, `innings`, `over` (1–20), `ball` (1–6), `striker`/`nonStriker`/`bowler` (`{ id, name }` snapshots), `runsBat`, `extraType` (`wide \| no_ball`), `extraRuns`, `wicket` (`bowled \| caught \| lbw \| run_out \| stumped`), `score` snapshot, `commentary`. Unique index `{ matchId: 1, seq: 1 }`; index `{ matchId: 1, gameNo: 1, innings: 1, over: 1 }` |
| `Team` | Teams and embedded batting-order rosters | `name`, `shortName` (unique uppercase), `players[]` (`name`, `role`: `batter \| bowler \| all_rounder \| wicket_keeper`, optional styles/stats) |
| `User` | Fan and admin accounts | `name` (max 50), `email` (unique lowercase), `passwordHash` (`select: false`), `role` (`fan \| admin`, default `fan`) |
| `Prediction` | Per-over run-bucket predictions | `userId`, `matchId`, `gameNo`, `innings`, `over`, `bucket` (`0-5 \| 6-10 \| 11+`), `points` (`null \| 0 \| 3 \| 10`). Unique index `{ userId: 1, matchId: 1, gameNo: 1, innings: 1, over: 1 }` |
| `ChatMessage` | Match-room fan chat | `matchId`, `userId`, `name`, `text` (max 280). Index `{ matchId: 1, createdAt: -1 }` |

---

## 6. Cricket Simulation Engine (`src/engine/`)

Pure, I/O-free modules responsible for T20 cricket rules and state transitions:
- **`rules.js`:** `RULES` (`ballsPerOver: 6`, `oversPerInnings: 20`, `maxWickets: 10`, `maxOversPerBowler: 4`), `EXTRA` (`wide`, `no_ball`), `BOWLER_WICKETS` (`bowled`, `caught`, `lbw`, `stumped`), `OUTCOMES`, `DISMISSALS`, `NO_BALL_RESULTS`.
- **`deliveryGenerator.js`:** Generates the next delivery outcome.
- **`inningsState.js`:** Initializes innings (`createInnings`), selects/rotates bowlers (`ensureBowler`), and checks innings completion (`isInningsOver`).
- **`scoringEngine.js`:** Pure `applyDelivery(state, delivery, battingOrder)` returning `{ state, ball }`.
- **`resultCalculator.js`:** Computes final match result text (`calculateResult`) from `firstInnings` and second-innings state.

---

## 7. Match Lifecycle & Simulation Services (`src/services/`)

- **`MatchService` (`match.service.js`):**
  - `boot()`: Resumes non-paused live matches (honoring `resumeAt` for innings breaks) and polls every `1000ms` to start scheduled `upcoming` matches whose `scheduledAt` has passed.
  - `finishInnings(matchId)`: Transitions innings 1 → innings 2 (setting `firstInnings`, chase `target = runs + 1`, and `resumeAt`), or at the end of innings 2 computes `result`. For `"demo"`, increments `gameNo` and loops immediately from ball 1; otherwise marks `status: "completed"`.
  - `control(matchId, action)`: Admin simulator controls (`start`, `pause`, `step`, `reset`).
- **`SimulationService` (`simulation.service.js`):**
  - Maintains per-match `setTimeout` loops (`#loops`) and in-flight promises (`#pending`).
  - `step(matchId)` / `#bowl(matchId)`:
    1. Loads match & team rosters from DB.
    2. Runs `ensureBowler` and `applyDelivery` in memory.
    3. Commits updated `Match.state` + `lastSeq` and creates the `Ball` document atomically inside `matchRepository.withTransaction(...)`.
    4. Announces `{ ...ball, type: "ball" }` via `publish(matchId, message)` and `onDelivery(message, { overEnded })` without blocking the next tick.

---

## 8. Real-Time Socket Layer (`src/socket/`)

- **Providers (`src/socket/providers/`):** Pluggable socket transport (`socketio` default via `env.SOCKET_PROVIDER`, plus `ws.provider.js` and `room-registry.js`).
- **Match Connection Handler (`src/socket/handlers/match.handler.js`):**
  - Expects query `?matchId=<id>&since=<seq>`.
  - Holds live delivery (`connection.hold()`), joins the `matchId` room, replays missed balls via `ballRepository.findBallsAfterSequence(matchId, since)`, and then calls `connection.release(...)` filtering out any `ball` event with `payload.seq <= lastSeq` so live broadcasts never duplicate or overtake replayed balls.
