## 1. Project Setup

- [x] 1.1 Create API and web app scaffolding with base folder structure
- [x] 1.2 Add backend dependencies (Express, Prisma, session, bcrypt, SMTP)
- [x] 1.3 Add frontend dependencies (React, router, API client)
- [x] 1.4 Add environment templates for API, web, and Docker

## 2. Database Schema

- [x] 2.1 Define Prisma schema for users, departments, memberships, attendance, leave, overtime, balances
- [x] 2.2 Generate initial migration and Prisma client

## 3. Authentication and Admin

- [x] 3.1 Implement session auth (login, logout, me, change password)
- [x] 3.2 Implement admin user CRUD with password reset and deactivate
- [x] 3.3 Implement department CRUD and user-department assignment

## 4. Attendance

- [x] 4.1 Implement clock-in endpoint with daily validation
- [x] 4.2 Implement clock-out endpoint with daily validation
- [x] 4.3 Implement attendance list endpoint

## 5. Leave Requests

- [x] 5.1 Implement leave request create/update/list endpoints
- [x] 5.2 Implement leave approval and rejection endpoints

## 6. Overtime Requests

- [x] 6.1 Implement overtime request create/update/list endpoints
- [x] 6.2 Implement overtime approval and rejection endpoints

## 7. Leave Balances

- [x] 7.1 Implement balance read/update endpoints for admins
- [x] 7.2 Implement monthly accrual job with idempotency guard

## 8. Email Notifications

- [x] 8.1 Implement SMTP mailer and integrate with user creation

## 9. Frontend UI

- [x] 9.1 Build login and change-password flow
- [x] 9.2 Build attendance page (clock in/out and history)
- [x] 9.3 Build leave request form and list
- [x] 9.4 Build overtime request form and list
- [x] 9.5 Build manager approval queue
- [x] 9.6 Build admin pages for users, departments, balances

## 10. Docker and Docs

- [x] 10.1 Add Dockerfiles and docker-compose with Postgres and pgAdmin
- [x] 10.2 Add quickstart instructions for local development
