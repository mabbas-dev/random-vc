# Aether — random 1-to-1 live video chat

Aether is a production-ready MVP for random live video chat: optional gender preference, timeout fallback matching, real WebRTC, live online counts, legal pages, AdSense-ready structure (no fake ads), and a small admin panel.

Video and audio are **never stored** on the server. Signaling uses Socket.IO. Matchmaking runs in server memory behind a replaceable interface (no Redis).

Repository: [https://github.com/mabbas-dev/random-vc](https://github.com/mabbas-dev/random-vc)

## Clone from GitHub

```bash
git clone https://github.com/mabbas-dev/random-vc.git
cd random-vc
npm install
```

Windows PowerShell:

```powershell
git clone https://github.com/mabbas-dev/random-vc.git
cd random-vc
npm install
```

Then follow **Installation** below (copy `.env`, start Postgres, seed, run `npm run dev`).

This stack needs **Node.js + PostgreSQL + a long-running Socket.IO process**. It will not run on shared PHP hosting (Hostinger shared, cPanel, etc.). Use a VPS for production.

## Prerequisites

- Node.js 20+
- PostgreSQL 15+ (Docker Compose is included)
- A Chromium, Firefox, or Safari browser with camera/microphone access

## Installation

```bash
npm install
```

Copy environment variables:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set at least:

- `DATABASE_URL`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (used by seed; never commit real secrets)
- `ADMIN_SESSION_SECRET` and `SESSION_SECRET` (each at least 32 characters)

## PostgreSQL

Using Docker:

```bash
docker compose up -d
```

Default URL (matches `docker-compose.yml`):

```
postgresql://aether:aether@localhost:5432/aether?schema=public
```

## Prisma

```bash
npm run db:push
npm run db:seed
```

`db:push` applies the schema. `db:seed` creates the admin user, homepage copy, FAQs, and site settings.

Optional:

```bash
npm run db:studio
```

## Development

```bash
npm run dev
```

`npm run dev` starts three processes:

- Next.js on port 3000 (pages and APIs)
- Socket.IO signaling on port 3001 (matchmaking and WebRTC signaling)
- HTTPS proxy on port 3443 for phones (camera requires HTTPS)

**Computer:** [http://localhost:3000](http://localhost:3000)

**Phone (same Wi‑Fi):** open the `https://YOUR-LAN-IP:3443` URL printed in the terminal. Chrome will warn about the certificate — tap Advanced, then Proceed. Do not use the `http://192.168...:3000` link; Android Chrome blocks the camera there.

## Production build

```bash
npm run build
npm start
```

Set `NODE_ENV=production`, `NEXT_PUBLIC_APP_URL`, and `NEXT_PUBLIC_SOCKET_URL` to your public HTTPS origin.

## Environment variables

See `.env.example`. Important groups:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin login |
| `ADMIN_SESSION_SECRET` / `SESSION_SECRET` | Signed httpOnly cookies |
| `MATCH_FALLBACK_SECONDS` | Wait before matching outside the requested gender |
| `NEXT_PUBLIC_STUN_SERVER` | Public STUN URL |
| `TURN_SERVER` / `TURN_USERNAME` / `TURN_PASSWORD` | Server-only TURN (issued via `/api/ice`) |

TURN credentials are **never** inlined into frontend bundles.

## WebRTC / STUN / TURN

- Browsers connect peer-to-peer after Socket.IO offer/answer and ICE exchange.
- STUN is enough on many home networks.
- For symmetric NAT or production reliability, configure a TURN server (coturn or a hosted provider) in the `TURN_*` variables.
- Clients fetch ICE servers from `GET /api/ice` after a valid anonymous session.

## Socket.IO

- Path: `/socket.io` on the signaling server (port 3001 in local development)
- Authenticated namespace (default): matchmaking + signaling (JWT from `/api/session`)
- `/public`: live online count only (no PII)
- Events are validated on the server. Duplicate tabs for the same session replace the previous socket.

## Matchmaking

Rules (see `lib/matchmaking/types.ts` and `server/matchmaking-service.ts`):

1. Honor `preferredGender` when a compatible partner is waiting.
2. After `MATCH_FALLBACK_SECONDS` (also editable in admin settings), fall back to any compatible waiting user.
3. Never match a session to itself, and never match blocked pairs.
4. Queue entries are removed as soon as a match is made.
5. Disconnects while waiting or immediately after a match are cleaned up.

The service is in-memory on purpose so it can later be replaced with PostgreSQL or another distributed store **without Redis**.

Online counts are real connected sessions, not estimates.

## Admin

1. Seed the database.
2. Visit `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. Open `/admin` for dashboard, reports, session bans, and CMS settings.

Passwords are hashed with bcrypt. Admin sessions use httpOnly cookies. Credentials are not hardcoded in source.

## Tests / quality

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Deployment

This app runs **Next.js** and a **Socket.IO signaling process**. Deploy both on a VPS, Render, Railway, Fly.io, or any host that can run `node`/`tsx` and talk to PostgreSQL.

Typical flow:

1. Provision PostgreSQL.
2. Set production env vars (HTTPS URLs, strong secrets, TURN, `NEXT_PUBLIC_SOCKET_URL`).
3. `npm ci && npm run db:push && npm run db:seed && npm run build && npm start`
4. Put TLS in front (Caddy, nginx, or the platform’s HTTPS).
5. Proxy `/socket.io` WebSocket upgrades to the signaling process.

### What you still configure for a real launch

- Jurisdiction-specific legal copy (privacy, terms, cookies)
- A production TURN server
- Strong unique secrets (replace the example strings)
- Optional advertising network tags — do not add fake ads or click automation
- Backups and a report-retention policy

## Architecture

- `app/` — Next.js App Router pages (marketing, `/video`, `/admin`, APIs)
- `server/standalone.ts` — Socket.IO signaling and matchmaking process
- `lib/` — Prisma, auth, validation, ICE config, settings
- `prisma/` — schema and seed
- `__tests__/` — matchmaking, validation, rate limit, session manager

Media never leaves the two browsers except via WebRTC. The server only brokers signaling and moderation metadata.
