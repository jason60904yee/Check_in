## Why

We need a unified attendance and leave/overtime workflow so employees can clock in/out, request leave/overtime, and get approvals in one system. This reduces manual tracking and makes balances and approvals auditable.

## What Changes

- Add employee clock-in/clock-out with daily constraints.
- Add leave and overtime request flows with single-level manager approval.
- Add admin management for users, departments, and leave balances.
- Add email notification for initial passwords.
- Provide Docker-based local deployment with Postgres and pgAdmin.

## Capabilities

### New Capabilities
- `auth-session`: Login with session + httpOnly cookie and password change requirement.
- `user-management`: Admin CRUD for users, roles, and account lifecycle.
- `department-management`: Admin CRUD for departments and manager assignment.
- `attendance-tracking`: Daily clock-in/clock-out records and queries.
- `leave-management`: Leave requests with status changes and delegate option.
- `overtime-management`: Overtime requests with time range input and status changes.
- `leave-balance-accrual`: Leave balance tracking with monthly accrual and admin adjustments.
- `email-notifications`: SMTP-based initial password delivery on user creation.

### Modified Capabilities
- (none)

## Impact

- New API endpoints for auth, attendance, leave, overtime, admin, and balances.
- New database schema in Postgres with Prisma migrations.
- New React UI pages for login, attendance, requests, approvals, and admin.
- Docker compose services for API, web, Postgres, and pgAdmin.
