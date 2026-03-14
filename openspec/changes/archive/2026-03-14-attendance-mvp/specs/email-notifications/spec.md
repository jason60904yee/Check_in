## ADDED Requirements

### Requirement: Send initial password email on user creation
The system SHALL attempt to send an email containing the initial password and login instructions when an admin creates a user.

#### Scenario: Email sent on user creation
- **WHEN** an admin creates a new user and SMTP is configured
- **THEN** the system sends the initial password email to the user's email address

### Requirement: Email failure is reported
The system SHALL report email delivery failure in the user creation response and log the error for administrators.

#### Scenario: SMTP failure
- **WHEN** the SMTP provider returns an error during user creation
- **THEN** the system logs the error and returns the created user with an email failure indicator
