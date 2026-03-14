# Attendance Management MVP

## Features
- Clock in/out with daily limits
- Leave and overtime requests with single-level approval
- Admin user, department, and leave balance management
- SMTP initial password email
- Docker-based stack with Postgres and pgAdmin

## Quickstart (Docker)
1. Copy `.env.example` to `.env` and adjust values.
2. Start services:
   ```bash
   docker compose up --build
   ```
3. API: `http://localhost:4000`
4. Web: `http://localhost:5173`
5. pgAdmin: `http://localhost:5050`

## Local Development (API/Web on host, DB in Docker)
1. Copy `.env.example` to `.env` and adjust values if needed.
2. Start only Postgres and pgAdmin:
   ```bash
   docker compose up -d postgres pgadmin
   ```
3. API:
   ```bash
   cd api
   npm install
   npm run prisma:generate
   npm start
   ```
4. Web:
   ```bash
   cd web
   npm install
   npm run dev
   ```

## Local Development
### API
```bash
cd api
npm install
npm run prisma:generate
npm start
```

### Web
```bash
cd web
npm install
npm run dev
```

## Notes
- Prisma migration SQL is included at `api/prisma/migrations/0001_init/migration.sql`.
- For a real environment, run Prisma migrations against the database after configuring `DATABASE_URL`.
