## Context

We are building an MVP attendance system with React, Express, Postgres, and Docker. It must support daily clock-in/out, leave and overtime requests with single-level approval, and admin user/department/balance management. Email is required for initial passwords via SMTP. Timezone is Asia/Taipei by default.

## Goals / Non-Goals

**Goals:**
- Deliver a working MVP with authentication, attendance, leave, overtime, approvals, and admin management.
- Keep the API RESTful and aligned with a React SPA.
- Provide a Docker-based local environment with Postgres and pgAdmin.

**Non-Goals:**
- No shift scheduling, geo-fencing, or backfill/retroactive punch editing.
- No payroll integration or statutory holiday rules.
- No multi-tenant or distributed scheduling.

## Decisions

- **Session + Cookie auth** over JWT to simplify server-side invalidation and avoid token storage complexity in the browser. Use httpOnly cookies and bcrypt password hashing.
- **Prisma ORM** for schema migrations and type-safe data access with Postgres.
- **Single daily attendance record** per user per day to match the MVP requirement and reduce complexity.
- **Single-level approval** using a primary department manager to keep workflow minimal.
- **Monthly accrual** implemented as an idempotent job in the API (startup and a scheduled check) with a per-user last-accrual marker to avoid double-apply.
- **SMTP for initial password** to keep deployment simple and avoid third-party API dependencies.

## Risks / Trade-offs

- [Accrual double-apply] ¡÷ Use a per-user accrual month marker and transactional update.
- [Timezone edge cases] ¡÷ Normalize date boundaries to configured timezone and store UTC timestamps.
- [Manager assignment gaps] ¡÷ Enforce primary department manager presence before approvals can be submitted.
- [Email deliverability] ¡÷ Provide clear SMTP config and fall back to logging in development.
