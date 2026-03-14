## ADDED Requirements

### Requirement: User can submit overtime requests
The system SHALL allow users to submit overtime requests with start/end datetime, computed hours, reason, and optional delegate.

#### Scenario: Submit overtime request
- **WHEN** a user submits a valid overtime request with end time after start time
- **THEN** the system computes total hours and creates the request with status `PENDING`

### Requirement: Manager can approve or reject overtime requests
The system SHALL allow the user's primary department manager to approve or reject a pending overtime request.

#### Scenario: Manager rejects overtime
- **WHEN** the primary department manager rejects a pending request
- **THEN** the system marks the request as `REJECTED` and records the approver and timestamp

### Requirement: User can view overtime requests
The system SHALL allow users to list their own overtime requests and statuses.

#### Scenario: List own overtime requests
- **WHEN** a user requests their overtime list
- **THEN** the system returns their requests with current status
