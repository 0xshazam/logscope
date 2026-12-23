# LogScope

A web app to import server logs, read them in one format and see what is going wrong. Spring Boot API, React interface, PostgreSQL.

## What it does

- Imports a log file (up to 50 MB) and detects the format of each line: NGINX or Apache access logs, Syslog, or JSON.
- Every 15 seconds, extracts the date, the level and the details of each line, and stores them in PostgreSQL (`jsonb`).
- Filters by level and date, shows charts (levels, sources, activity per hour) and exports to PDF.
- Accounts with JWT and two roles. A user sees only their own files; an administrator sees everything and manages the users.
- The backend's own logs can be sent to Elasticsearch with Filebeat and explored in Kibana.

```mermaid
flowchart LR
    U[Browser] --> F[React + NGINX]
    U --> B[Spring Boot API]
    B --> P[(PostgreSQL)]
    B -. app.log .-> FB[Filebeat]
    FB --> E[(Elasticsearch)]
    E --> K[Kibana]
```

## Stack

| Part | Tools |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Security, JWT, JPA/Hibernate |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts |
| Data | PostgreSQL 15 |
| Logs | Filebeat, Elasticsearch, Kibana 8.13 |
| CI/CD | GitHub Actions: tests, then Docker images pushed to Docker Hub |

## Run it with Docker

You need Docker with Compose.

```bash
cp .env.example .env      # then choose your own passwords
docker compose up -d --build
```

Open http://localhost:3000 and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`, or create an account. The API documentation is at http://localhost:8080/swagger-ui/index.html.

## Run it for development

You need Java 21 and Node.js 20.19 or newer.

```bash
docker compose -f docker-compose.dev.yml up -d   # database only
cd backend && sh mvnw spring-boot:run            # API on port 8080
cd frontend && npm ci && npm run dev             # in a second terminal, port 3000
```

Tests, with the database running: `cd backend && sh mvnw test`

### Logs in Kibana

With the backend started from `backend/` as above:

```bash
docker compose -f backend/elk/docker-compose.yml up -d
```

Kibana opens on http://localhost:5601. Elasticsearch runs without a password here, so keep it on your own machine.

## Known limits

- The JWT key is created at each start, so a restart signs everyone out.
- The interface calls the API on `http://localhost:8080`; another address needs a change in `frontend/src/services/apiClient.ts` and in the CORS settings.
- Lines in an unknown format are removed during parsing.
- Syslog lines carry no year, so the current year is used.
- There is one automated test: the backend starts against a real PostgreSQL.
