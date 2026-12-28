# PU-Connect — Campus Marketplace

A campus commerce platform for university students to buy, sell, and trade safely within their campus community. Features real-time chat, listing management, and a mobile-first UI.

## Migration status

The Django application remains the current production app. A separate Next.js
and TypeScript app is being built in `web/` for eventual deployment to Vercel;
set the Vercel project root directory to `web`.

The new app will use Turso as its live database. The existing SQLite database
has not been imported or modified, and Cloudflare R2 remains the media store
and private backup location during migration. Do not switch production traffic
until data import and feature verification are complete.

## Tech Stack

- **Backend**: Django 5.0, Django Channels (ASGI), Daphne
- **Database**: SQLite (single file — `global.db` for all data)
- **Media Storage**: Cloudflare R2 (images, avatars, voice notes)
- **Real-time**: Redis + Django Channels (WebSockets)
- **Frontend**: Vanilla JS, CSS custom properties
- **Deployment**: Docker + GCP Compute Engine VM

## Database Architecture

| Database | File | Contains |
|----------|------|----------|
| `default` | `global.db` | All data (listings, profiles, categories, auth, sessions, messages, conversations, notifications, push subscriptions) |

Routing is handled by `pu_mp/router.py` — all apps route to the default database.
Although Django settings still define a legacy `user_db` (`user.db`), the
router sends application queries and migrations to `default`; the R2 database
sync currently backs up only `global.db`.

## Local Development

### Prerequisites
- Docker & Docker Compose
- Python 3.12+ and Pipenv (optional, for running without Docker)

### 1. Clone
```bash
git clone <repository-url>
cd PU-Connect
```

### 2. Environment variables
Create a `.env` file in the project root (see `.env.example` for all options):
```env
SECRET_KEY=your-secret-key
DEBUG=True
REDIS_URL=redis://redis:6379
DJANGO_SUPERUSER_USERNAME=admin
DJANGO_SUPERUSER_PASSWORD=admin_pass
DJANGO_SUPERUSER_EMAIL=admin@example.com

# Cloudflare R2 (media storage)
CF_R2_ACCOUNT_ID=your-account-id
CF_R2_ACCESS_KEY_ID=your-key-id
CF_R2_SECRET_ACCESS_KEY=your-secret
CF_R2_BUCKET_NAME=puconnect-media
# Public media domain connected to the R2 bucket (base URL for uploads)
MEDIA_URL=https://media.pentvarsconnect.com/

# Cloudflare R2 (database backup)
CF_R2_DB_BUCKET=puconnect-db

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Web Push VAPID keys
VAPID_PUBLIC_KEY=your-vapid-public-key
VAPID_PRIVATE_KEY=your-vapid-private-key
VAPID_CLAIMS_EMAIL=your-email@domain.com

# Paystack
PAYSTACK_SECRET_KEY=your-paystack-secret-key
PAYSTACK_PUBLIC_KEY=your-paystack-public-key

# Django Sites
SITE_DOMAIN=localhost
SITE_NAME=PU-Connect
```

### 3. Run
```bash
docker-compose -f docker-compose.dev.yml up --build
```
App available at `http://localhost:8000`. SQLite files are stored in a Docker volume at `/var/data/`.

**Health check**: `http://localhost:8000/health/`

## Production (GCP VM)

Set `DATA_DIR` to a persistent directory on your VM disk:
```env
DATA_DIR=/var/data
```

The `global.db` will be stored at `/var/data/` and persist across restarts and redeploys. Database backups are synced to Cloudflare R2 bucket `CF_R2_DB_BUCKET`.

### Environment Variables

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Long random string (50+ chars) |
| `DEBUG` | Set to `False` in production |
| `DATA_DIR` | Path to persistent data directory (e.g. `/var/data`) |
| `REDIS_URL` | Redis connection string |
| `CF_R2_ACCOUNT_ID` | Cloudflare R2 account ID |
| `CF_R2_ACCESS_KEY_ID` | R2 API key ID |
| `CF_R2_SECRET_ACCESS_KEY` | R2 API secret |
| `CF_R2_BUCKET_NAME` | R2 bucket name for media |
| `CF_R2_DB_BUCKET` | R2 bucket name for database backups (private) |
| `MEDIA_URL` | Public custom domain base URL for media files (e.g. `https://media.your-site.com/`) |
| `DJANGO_SUPERUSER_USERNAME` | Auto-creates admin on first deploy |
| `DJANGO_SUPERUSER_PASSWORD` | Admin password |
| `DJANGO_SUPERUSER_EMAIL` | Admin email |
| `GOOGLE_CLIENT_ID` | Google OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2 client secret |
| `VAPID_PUBLIC_KEY` | Web Push VAPID public key |
| `VAPID_PRIVATE_KEY` | Web Push VAPID private key (base64-encoded PEM) |
| `VAPID_CLAIMS_EMAIL` | Contact email for VAPID claims |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key |
| `SITE_DOMAIN` | Production domain for Django Sites framework |
| `SITE_NAME` | Site name for Django Sites framework |
| `ALLOWED_HOSTS` | Comma-separated list of allowed hosts |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated list of trusted origins for CSRF |

### Health Check
The application exposes a health check endpoint at `/health/` for load balancers and monitoring:
- Returns `200 OK` with `{"status": "healthy"}` when database and Redis are accessible
- Returns `503 Service Unavailable` with `{"status": "unhealthy"}` if checks fail

### SSL/TLS
SSL certificates are managed automatically via Let's Encrypt (Certbot) in the Docker Compose stack. Certificates are stored in the `certbot_conf` volume and renewed every 12 hours.

### Deployment
```bash
docker-compose up --build -d
```

The entrypoint handles:
1. Syncing database from R2 backup
2. Running migrations
3. Creating superuser (if env vars set)
4. Configuring Django Sites domain
5. Collecting static files
6. Flushing database to R2 backup
7. Starting Daphne ASGI server
