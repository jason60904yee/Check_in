## ADDED Requirements

### Requirement: System tracks leave balances per user
The system SHALL store annual and compensatory leave balances in hours per user, along with monthly accrual settings for each balance.

#### Scenario: Read balances
- **WHEN** an authorized user requests leave balances
- **THEN** the system returns current annual and compensatory balances and monthly accrual settings

### Requirement: Monthly accrual is applied once per month
The system SHALL apply monthly accrual to each user's balances at most once per calendar month.

#### Scenario: Apply monthly accrual
- **WHEN** the accrual job runs for a user who has not been accrued for the current month
- **THEN** the system increases balances by the configured monthly amounts and records the accrual month

### Requirement: Admin can adjust balances
The system SHALL allow admins to adjust a user's annual and compensatory balances.

#### Scenario: Admin adjusts balance
- **WHEN** an admin updates a user's balance
- **THEN** the system stores the new balance values
