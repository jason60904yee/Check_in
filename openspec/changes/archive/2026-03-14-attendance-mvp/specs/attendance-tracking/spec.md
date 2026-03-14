## ADDED Requirements

### Requirement: User can clock in once per day
The system SHALL allow a user to create one clock-in record per day.

#### Scenario: Successful clock in
- **WHEN** a user with no clock-in for the current day submits a clock-in
- **THEN** the system records the clock-in time and returns the record

### Requirement: User can clock out once per day after clock in
The system SHALL allow a user to create one clock-out record per day only after a clock-in exists for that day.

#### Scenario: Successful clock out
- **WHEN** a user with a clock-in and no clock-out for the current day submits a clock-out
- **THEN** the system records the clock-out time and returns the record

### Requirement: User can view attendance history
The system SHALL allow a user to list their attendance records by date range.

#### Scenario: List attendance
- **WHEN** a user requests attendance records for a date range
- **THEN** the system returns records within the range
