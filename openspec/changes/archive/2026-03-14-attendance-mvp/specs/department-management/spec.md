## ADDED Requirements

### Requirement: Admin can manage departments and managers
The system SHALL allow admins to create, update, and delete departments and assign a manager user to each department.

#### Scenario: Admin creates a department
- **WHEN** an admin creates a department with a manager
- **THEN** the system stores the department and manager association

### Requirement: Users can belong to multiple departments with one primary
The system SHALL allow users to be assigned to multiple departments and SHALL enforce exactly one primary department per user.

#### Scenario: Enforce primary department
- **WHEN** an admin assigns department memberships for a user
- **THEN** the system accepts the request only if exactly one membership is marked primary

### Requirement: Prevent deletion of departments with members
The system SHALL prevent deletion of a department that still has assigned users.

#### Scenario: Attempt to delete a populated department
- **WHEN** an admin attempts to delete a department with assigned users
- **THEN** the system rejects the deletion with a validation error
