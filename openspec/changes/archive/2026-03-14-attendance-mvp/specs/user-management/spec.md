## ADDED Requirements

### Requirement: Admin can create users
The system SHALL allow admins to create users with email, name, role, department assignments, a primary department, and monthly accrual settings, and SHALL generate an initial password marked for change.

#### Scenario: Admin creates a user
- **WHEN** an admin submits a valid user creation request
- **THEN** the system creates the user, marks password change required, and returns the user record

### Requirement: Admin can update and deactivate users
The system SHALL allow admins to update user profile fields and role, and SHALL allow deactivation of a user account to prevent login while retaining historical data.

#### Scenario: Admin deactivates a user
- **WHEN** an admin deactivates a user account
- **THEN** the user can no longer authenticate and remains visible in historical records

### Requirement: Admin can reset passwords
The system SHALL allow admins to reset a user's password to a new temporary value and require the user to change it on next login.

#### Scenario: Admin resets password
- **WHEN** an admin resets a user's password
- **THEN** the system stores the new password hash and sets password-change-required
