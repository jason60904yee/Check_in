## ADDED Requirements

### Requirement: User can submit leave requests
The system SHALL allow users to submit leave requests with type (annual or compensatory), start/end datetime, total hours, reason, and optional delegate.

#### Scenario: Submit leave request
- **WHEN** a user submits a valid leave request
- **THEN** the system creates the request with status `PENDING`

### Requirement: Leave requests validate available balance
The system SHALL validate that the user has sufficient balance for the requested leave type before accepting the request.

#### Scenario: Insufficient balance
- **WHEN** a user requests more hours than their balance for the selected leave type
- **THEN** the system rejects the request with a validation error

### Requirement: Manager can approve or reject leave requests
The system SHALL allow the user's primary department manager to approve or reject a pending leave request.

#### Scenario: Manager approves leave
- **WHEN** the primary department manager approves a pending request
- **THEN** the system marks the request as `APPROVED` and records the approver and timestamp

### Requirement: User can view leave requests
The system SHALL allow users to list their own leave requests and statuses.

#### Scenario: List own leave requests
- **WHEN** a user requests their leave list
- **THEN** the system returns their requests with current status
