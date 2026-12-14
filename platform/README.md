# PresenceOS platform (Phase 1)

A multi-agency SaaS for building client websites and publishing them to Hetzner Cloud.
Three levels of users:

| Role | Can do |
|---|---|
| **Platform admin** | First-run setup, platform name/currency/languages, see and pause agencies |
| **Agency owner / staff** | Clients, websites (mini CMS), Hetzner servers, publishing, team |
| **Client** | Their own dashboard: website status, preview, invoices |

## What works today

- **Setup wizard** on first launch: platform name, default currency (any ISO currency), languages offered, admin account.
- **Agency self-signup** (can be switched off), agency settings, team members.
- **Multi-language**: English, German, French, Spanish and Arabic (right-to-left). Each user picks their language. Add a language by adding a JSON file in `src/i18n/messages/` (missing keys fall back to English).
- **Clients**: add/edit, package, monthly fee in the agency's currency, status, client logins.
- **Websites**: four industry templates (restaurant, clinic, real estate, retail), page content editor, live preview, publishing history.
- **Hetzner**: connect an API token (stored encrypted), create servers from the panel (Ubuntu + Caddy with automatic HTTPS + firewall), refresh status.
- **Publishing**: a background worker uploads the site over SSH, configures Caddy and reloads it. Without a custom domain the site gets a free test address (`*.sslip.io`) with real HTTPS.
- **Dashboards**: agency command center (revenue, clients, sites, servers, activity) and client portal.
- **Security**: hashed passwords (bcrypt), server-side sessions, login throttling, encrypted secrets (AES-256-GCM), strict per-agency data isolation, SSH host key pinning, audit log.

Not yet built (later phases): AI content, social media posting, Stripe billing, analytics, Reels, the full chart dashboards from `../mockups/dashboard`.

## Run it locally

Needs Node 22+, pnpm, Postgres 16 and Redis 7 (`docker compose up -d` starts both).

```bash
cp .env.example .env            # then set APP_SECRET: openssl rand -hex 32
pnpm install
pnpm db:migrate
pnpm build && pnpm start        # control panel on http://localhost:3000
pnpm worker                     # second terminal: publishing worker
```

Open http://localhost:3000 and the setup wizard starts.

## How publishing works

1. Agency owner pastes a Hetzner **Read & Write** API token on the Servers page. The platform creates an SSH key pair for that agency.
2. "Create server" calls the Hetzner API with a cloud-init script (`src/lib/hetzner.ts`) that installs Caddy, a `deploy` user that can only reload Caddy, and a firewall (22/80/443).
3. "Publish" queues a job. The worker (`worker/index.ts` → `src/lib/publish.ts`) renders the site, uploads it to `/srv/sites/<site-id>/`, writes `/etc/caddy/sites/<site-id>.caddy` and reloads Caddy. Caddy gets the HTTPS certificate automatically.
4. For a custom domain, point the domain's DNS A record to the server IP, enter the domain on the website page, and publish again.

Hetzner bills the agency's own account for servers created from the panel.

## Tests

```bash
pnpm test        # unit tests: encryption, money, templates, publishing config, Hetzner client, translations
pnpm typecheck
```

The full flow (setup → agency signup → client → website → preview → publish over SSH to Caddy → live HTTPS site) was also checked in a browser against a local stand-in server. It has not yet been run against a real Hetzner account.

## Code map

| Path | What |
|---|---|
| `src/db/schema.ts` | Database tables |
| `src/lib/auth.ts` | Sessions, roles, audit log |
| `src/lib/tenant.ts` | Per-agency data access guards |
| `src/lib/templates.ts` | Website generator and industry presets |
| `src/lib/hetzner.ts` | Hetzner API client and server setup script |
| `src/lib/deploy.ts`, `src/lib/publish.ts` | SSH upload and publish job |
| `src/i18n/` | Languages |
| `src/app/` | Pages: `setup`, `login`, `signup`, `admin`, `agency`, `portal`, `preview` |
