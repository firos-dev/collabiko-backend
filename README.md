# Collabiko API

Backend API for **Collabiko**, a platform connecting Brands and Influencers for marketing campaigns.

## Tech Stack

- **Runtime:** Node.js v20+
- **Language:** TypeScript
- **Framework:** Express.js
- **ORM:** TypeORM
- **Database:** PostgreSQL
- **Validation:** class-validator + class-transformer
- **Security:** helmet, cors, express-rate-limit, hpp, dotenv
- **Logging:** morgan + winston
- **Auth:** Placeholder (501) — JWT/session to be implemented later

## Prerequisites

- Node.js v20 or higher
- PostgreSQL (running locally or remote)
- npm or yarn

## Setup

1. **Clone and install**

   ```bash
   cd server
   npm install
   ```

2. **Environment**

   Copy the example env file and set your values:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set at least:

   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` for PostgreSQL
   - `ALLOWED_ORIGINS` (comma-separated) for CORS
   - Optionally `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX`

3. **Database**

   Create a PostgreSQL database named `collabiko` (or the value of `DB_NAME`):

   ```bash
   createdb collabiko
   ```

   In **development**, TypeORM will create/update tables automatically (`synchronize: true`).  
   In **production**, use migrations; do not rely on synchronize.

4. **Run**

   **Development** (watch mode):

   ```bash
   npm run dev
   ```

   **Production** (build then start):

   ```bash
   npm run build
   npm start
   ```

   The API listens on the port set in `PORT` (default `3000`).

## Scripts

| Script    | Description                          |
| --------- | ------------------------------------ |
| `npm run dev`   | Start with ts-node-dev (watch)       |
| `npm run build` | Compile TypeScript to `dist/`        |
| `npm start`     | Run compiled `dist/server.js`        |
| `npm run debug` | Run with Node inspector (attach debugger on port 9229) |
| `npm run typeorm` | TypeORM CLI (typeorm-ts-node-commonjs) |

## Debugging

VS Code/Cursor launch configs are in `.vscode/launch.json`:

- **Launch Server (TS)** — Start the server under the debugger with ts-node; breakpoints in `.ts` files work.
- **Launch Server (compiled)** — Build then run `dist/server.js` under the debugger.
- **Attach to Process** — Attach to an already running Node process (e.g. after `npm run debug`). Default inspector port: 9229.

## API

- **Health:** `GET /api/health` — returns `{ success: true, message: "Collabiko API is running" }`.
- Other routes are stubs; auth middleware returns 501 until JWT is implemented.

## Project Structure

```
src/
├── config/          # database, env, logger
├── entities/        # TypeORM entities (21 tables)
├── middleware/      # security, errorHandler, notFound, auth stub
├── migrations/      # TypeORM migrations
├── routes/          # route aggregator
├── types/           # shared enums
├── app.ts           # Express app setup
└── server.ts        # Entry point, DB init, graceful shutdown
```

## Security

- **Helmet** — secure HTTP headers (CSP, HSTS, X-Frame-Options, etc.).
- **CORS** — restricted to origins in `ALLOWED_ORIGINS`; credentials allowed.
- **Rate limit** — configurable per IP (default 100 requests / 15 min).
- **HPP** — HTTP Parameter Pollution prevention.
- **Body size** — JSON body limited to 10kb.
- **SQL** — use TypeORM parameterized queries only; no raw string interpolation.
- **Logs** — request body and sensitive headers are not logged.

## Error Handling

- Custom `AppError` with `statusCode` and `isOperational`.
- Global error handler returns `{ success: false, message }` and optionally `stack` in development.
- Unhandled rejections and uncaught exceptions are logged and trigger a graceful shutdown.

## License

Private / project-specific.
