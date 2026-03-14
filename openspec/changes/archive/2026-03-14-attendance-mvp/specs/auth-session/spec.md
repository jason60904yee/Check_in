## ADDED Requirements

### Requirement: User can log in with email and password
The system SHALL authenticate users using email and password and create a server-side session with an httpOnly cookie.

#### Scenario: Successful login
- **WHEN** a user submits valid email and password
- **THEN** the system creates a session and returns the user profile with a session cookie

### Requirement: Password change is required on first login
The system SHALL mark newly created users as requiring a password change and SHALL block non-auth API access until the password is updated.

#### Scenario: First login requires change
- **WHEN** a user flagged as requiring a password change logs in
- **THEN** the system returns `requiresPasswordChange=true` and rejects non-auth requests with a password-change-required error

### Requirement: User can change password
The system SHALL allow authenticated users to change their password and clear the password-change-required flag.

#### Scenario: Change password
- **WHEN** an authenticated user submits a valid new password
- **THEN** the system updates the password hash and clears the password-change-required flag
