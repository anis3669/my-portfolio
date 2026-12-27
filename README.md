# My Portfolio

A full-stack personal portfolio and content management system built with React, TypeScript, Express, and MySQL.

The public website presents profile information, skills, projects, experience, and a contact form. A protected admin dashboard allows portfolio content to be managed without editing source code.

## Features

### Public Portfolio

- Responsive single-page portfolio
- Dynamic profile, projects, skills, and experience sections
- Social and resume links
- Contact form with email delivery
- Animated, accessible, and mobile-friendly interface

### Admin Dashboard

- Session-based administrator authentication
- Profile management
- Project management
- Skill management
- Experience management
- Default data seeding

### Security

- HTTP security headers with Helmet
- Restricted CORS origins
- Secure, HTTP-only session cookies
- Password hashing with bcrypt
- Request body size limits
- Production environment validation

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, Wouter |
| Backend | Node.js, Express 5, TypeScript |
| Database | MySQL, Drizzle ORM |
| Authentication | Express Session, MySQL session store |
| Email | Nodemailer |
| Logging | Pino |
| Package Management | pnpm workspaces |

## Project Structure

```text
my-portfolio/
├── artifacts/
│   ├── api-server/          # Express API
│   │   ├── src/routes/      # REST API routes
│   │   ├── src/middlewares/ # Authentication middleware
│   │   └── src/lib/         # Server utilities
│   └── portfolio/           # React application
│       └── src/
│           ├── components/  # Portfolio and UI components
│           ├── pages/       # Public and admin pages
│           ├── hooks/       # Shared React hooks
│           └── lib/         # API and fallback helpers
├── lib/
│   └── db/                  # Database schema and migrations
├── .env.example
├── pnpm-workspace.yaml
└── package.json
```

## Prerequisites

- Node.js 20 or later
- pnpm
- MySQL 8 or a compatible hosted MySQL service

Enable pnpm if it is not already available:

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/anis3669/my-portfolio.git
cd my-portfolio
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Create the environment file

Copy the example configuration:

```bash
cp .env.example .env
```

Then update the values in `.env`. Never commit this file or expose real credentials.

### 4. Create the MySQL database

Create a database named `portfolio`, or change the database name in `DATABASE_URL`.

Example local connection:

```env
DATABASE_URL=mysql://root:@localhost:3306/portfolio
```

Apply the database migrations:

```bash
pnpm db:push
```

### 5. Start development servers

```bash
pnpm dev
```

This starts:

- Portfolio: `http://localhost:5173`
- API: `http://localhost:8080`

## Environment Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL connection URL |
| `SESSION_SECRET` | Yes | Random secret of at least 32 characters in production |
| `CORS_ORIGIN` | Production | Public frontend origin allowed to call the API |
| `FRONTEND_URL` | Optional | Alternate comma-separated frontend origins |
| `PORT` | Optional | API port; defaults to `8080` |
| `ADMIN_USERNAME` | Yes | Initial administrator username |
| `ADMIN_PASSWORD` | Yes | Initial administrator password |
| `SESSION_COOKIE_SAMESITE` | Optional | `lax`, `strict`, or `none` |
| `TRUST_PROXY_HOPS` | Optional | Trusted reverse-proxy hop count |
| `MAIL_HOST` | Optional | SMTP host |
| `MAIL_PORT` | Optional | SMTP port |
| `MAIL_SECURE` | Optional | Use TLS directly; usually `true` for port 465 |
| `MAIL_USER` | Optional | SMTP account username |
| `MAIL_PASS` | Optional | SMTP account password or app password |
| `MAIL_TO` | Optional | Recipient address for contact-form messages |

Generate a secure session secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

For a frontend hosted separately from the API, set this Vite build variable:

```env
VITE_API_URL=https://api.example.com
```

Use `VITE_API_URL=auto` or leave it unset for same-origin frontend/API deployments.

## Available Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Run the frontend and API in development mode |
| `pnpm build` | Typecheck and build the full workspace |
| `pnpm typecheck` | Typecheck the database, frontend, and API |
| `pnpm db:push` | Apply pending database migrations |
| `pnpm build:web` | Build only the frontend |
| `pnpm build:api` | Build only the API |
| `pnpm start:api` | Start the production API |
| `pnpm preview:web` | Preview the production frontend locally |

## Production Build

Apply migrations and build the workspace:

```bash
pnpm db:push
pnpm build
```

Start the API:

```bash
pnpm start:api
```

The API will listen on `PORT`, defaulting to `8080`.

Deploy the contents of:

```text
artifacts/portfolio/dist/public
```

to a static hosting provider or CDN.

### Deployment Checklist

- Set `NODE_ENV=production`
- Set a strong, unique `SESSION_SECRET`
- Set `CORS_ORIGIN` to the deployed frontend URL
- Set production `DATABASE_URL`
- Set a strong `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Set `TRUST_PROXY_HOPS` when hosted behind a reverse proxy
- Configure SMTP variables to enable contact-form email
- Configure `VITE_API_URL` if the frontend and API use different domains
- Serve the frontend through an SPA fallback so `/admin/...` routes resolve correctly
- Apply migrations before starting the API

The API includes a health endpoint:

```text
GET /api/healthz
```

## API Routes

| Area | Main Endpoints |
| --- | --- |
| Health | `GET /api/healthz` |
| Authentication | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Profile | `/api/profile` |
| Projects | `/api/projects` |
| Skills | `/api/skills` |
| Experience | `/api/experiences` |
| Contact | `POST /api/contact` |
| Seed | `POST /api/seed` |

Admin routes require an authenticated session.

## Database Changes

Database schema changes use numbered SQL migrations in `lib/db/drizzle`.

After changing a schema:

1. Add a new numbered migration and snapshot.
2. Run `pnpm db:push`.
3. Verify the migration before deployment.
4. Apply migrations in staging before production.

Applied migrations are recorded in the `__drizzle_migrations` table.

## Troubleshooting

### API will not start

- Confirm `DATABASE_URL` points to a reachable MySQL database.
- Confirm `SESSION_SECRET` is set.
- In production, confirm `CORS_ORIGIN` or `FRONTEND_URL` is set.
- Confirm `ADMIN_PASSWORD` is not an example or placeholder value.

### Frontend cannot reach the API

- Confirm the API is running.
- Confirm `VITE_API_URL` is correct at build time.
- Confirm the frontend origin is included in `CORS_ORIGIN`.
- Confirm the API and frontend permit the required session-cookie settings.

### Windows PowerShell blocks pnpm

Run pnpm through the executable shim:

```powershell
pnpm.cmd install
```

Alternatively, enable the PowerShell script policy with administrator approval:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Contributing

1. Create a feature branch.
2. Keep changes focused and consistent with the existing workspace structure.
3. Run `pnpm typecheck` and `pnpm build`.
4. Test database migrations against a local or staging MySQL database.
5. Open a pull request with a clear summary and verification steps.

## Author

**Anis Bastola**

- GitHub: [github.com/anis3669](https://github.com/anis3669)
- LinkedIn: [linkedin.com/in/anis-bastola](https://linkedin.com/in/anis-bastola)
