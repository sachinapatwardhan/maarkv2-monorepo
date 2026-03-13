# Assign Device Technical Specification

## Document Purpose
This document defines the technical specification for rewriting the legacy `AssignDevice` feature from:

- frontend: `GPScannerAdmin` (AngularJS 1.x)
- backend: `GPScannerAPI` (Express + Sequelize + raw SQL)

into an Nx monorepo using:

- Angular 18
- NestJS
- TypeORM

It captures the verified legacy behavior, identifies design risks, and proposes the target architecture, API contracts, data model, validation rules, and implementation boundaries.

## Verified Legacy Sources

### Frontend
- `GPScannerAdmin/src/app/main/AssignDevice/AssignDevice.module.js`
- `GPScannerAdmin/src/app/main/AssignDevice/AssignDevice.controller.js`
- `GPScannerAdmin/src/app/main/AssignDevice/AssignDevice.html`
- `GPScannerAdmin/src/app/main/AssignDevice/dialogs/ImportAssignDevice/ImportAssignDevice.controller.js`
- `GPScannerAdmin/src/app/main/AssignDevice/dialogs/ImportAssignDevice/ImportAssignDevice.html`

### Backend
- `GPScannerAPI/controllers/admin.js`
- `GPScannerAPI/models1/tblgpsdevice.js`
- `GPScannerAPI/models1/tbldeviceagentretailer.js`
- `GPScannerAPI/models1/tbluserinformation.js`
- `GPScannerAPI/models1/tbluserinrole.js`
- `GPScannerAPI/models1/tblrole.js`
- `GPScannerAPI/models1/tblappinfo.js`

## Legacy System Summary

### Frontend Runtime Pattern
The legacy screen is an AngularJS state `app.AssignDevice` at URL `/AssignDevice`.

It uses:

- Angular Material
- Angular DataTables
- AngularJS scope/controller pattern
- cookie-based role checks in UI

### Backend Runtime Pattern
The backend exposes endpoints in `controllers/admin.js`.

It uses:

- Express router
- Sequelize models
- raw SQL for listing
- `formidable` for file uploads
- `xlsx` for Excel parsing
- `excel-export` for template generation

## Verified Legacy Feature Flow

### 1. Screen Initialization
Frontend checks `UserRoles` from cookies.

- Super Admin sees app selector.
- App Admin works in fixed `$rootScope.AppName`.

The screen loads app options from:

- `GET appsetting/GetAllAppInfo`

### 2. Device Listing
The table loads through:

- `GET admin/getAllGpsDevicesNew`

Request includes:

- DataTables paging and sorting parameters
- `search.value`
- `AppName`
- optional `agentId`

The legacy backend builds raw SQL joining:

- `tblgpsdevice`
- `tblsimdetails`
- `tbltelco`
- `tblcountrymgmt`
- `tbldeviceagentretailer`

Returned rows are then used by the frontend to derive:

- `isChecked`
- `isDisabled`

### 3. Agent Autocomplete
The agent lookup uses:

- `GET admin/getAutocompleteSalesAgentNew`

Parameters:

- `username`
- `idApp`

The backend returns up to 20 users where:

- `tbluserinformation.idApp = idApp`
- username matches by `LIKE`
- role is `Sales Agent`

### 4. Single Assign / Unassign
Checkbox toggle calls:

- `POST admin/assignDevice`

Body:

- `deviceId`
- `userId`
- `appName`
- `assign`

Assign behavior:

- reject if device already exists in `tbldeviceagentretailer`
- verify device exists in `tblgpsdevice` for the app
- verify user exists
- create assignment row

Unassign behavior:

- find mapping by `agentId + deviceId`
- reject if mapping does not exist
- reject if `retailerId` is not null
- delete row

### 5. Bulk Import
Dialog submits multipart request to:

- `POST admin/assignDeviceByExcelNew`

Form fields:

- `file`
- `createdBy`
- `appName`

Legacy validation:

- first sheet only
- A1 must be `IMEI`
- B1 must be `Assign To Username`
- sheet must contain at least one data row

Per-row logic:

- read `IMEI`
- derive `deviceId` as `trim().substring(1)`
- read username
- reject if device already assigned
- verify device in selected app
- verify user exists in selected app and has `Sales Agent` role
- create assignment row

### 6. Template Download
Template endpoint:

- `GET admin/downloadAssignDeviceExcelTemplate`

Output columns:

- `IMEI`
- `Assign To Username`

## Legacy Data Model

### `tblgpsdevice`
Relevant fields:

- `id`
- `DeviceId`
- `IMEI`
- `CreatedDate`
- `Type`
- `Version`
- `CreatedBy`
- `CountryId`
- `AppName`
- `idSim`
- `ExpiryDate`
- `Status`

### `tbldeviceagentretailer`
Relevant fields:

- `id`
- `agentId`
- `retailerId`
- `deviceId`
- `activatedDatetime`
- `expiryDatetime`
- `createdDatetime`
- `lastModifiedDatetime`
- `idDistributor`

### `tbluserinformation`
Relevant fields:

- `id`
- `username`
- `email`
- `idApp`

### Role Mapping
Role membership is determined through:

- `tbluserinrole.userId`
- `tbluserinrole.roleId`
- `tblrole.RoleName`

### App Mapping
App lookup is done through:

- `tblappinfo.Id`
- `tblappinfo.AppName`

## Legacy Issues To Correct

### Security Risks
- `getAllGpsDevicesNew` concatenates SQL directly from request values.
- The controller code does not consistently enforce authentication and authorization at endpoint level.
- UI role checks are trusted for visibility but are not sufficient for access control.

### Data Integrity Risks
- Single assign checks for existing assignment in application code only.
- Bulk import has no transaction boundary.
- The import path derives `deviceId` from IMEI via `substring(1)`, which is not robust.
- Unassign relies on nullable `retailerId` as implicit downstream state.

### UX / Maintainability Risks
- Checkbox binding depends on DataTables row index.
- The list endpoint exposes mixed assignment states and sorts them using derived `IsActive`.
- Partial import failures are not returned with row detail.
- The API uses legacy route names that are tightly coupled to UI behavior.

## Target Nx Workspace Design

## Recommended Apps
- `apps/admin-web`
- `apps/api`

## Recommended Shared Libraries
- `libs/shared/auth`
- `libs/shared/contracts/device-assignment`
- `libs/shared/util-validation`
- `libs/server/data-access`
- `libs/server/device-assignment/domain`
- `libs/server/device-assignment/application`
- `libs/server/device-assignment/infrastructure`
- `libs/web/device-assignment/feature-list`
- `libs/web/device-assignment/feature-import`
- `libs/web/device-assignment/data-access`
- `libs/web/device-assignment/ui`

## Recommended Bounded Context
Create a dedicated `device-assignment` domain rather than hiding this feature under a generic admin module.

This keeps:

- APIs cohesive
- DTOs reusable
- policies explicit
- downstream agent-retailer flows easier to compose

## Target Backend Design

## NestJS Module Structure
Suggested backend module:

- `device-assignment.module.ts`
- `device-assignment.controller.ts`
- `device-assignment.service.ts`
- `device-assignment-import.service.ts`
- `device-assignment-policy.service.ts`
- `device-assignment.repository.ts` or query service layer
- `dto/`
- `entities/`
- `mappers/`
- `validators/`

## Controllers
Recommended routes:

- `GET /device-assignments/devices`
- `GET /device-assignments/agents/autocomplete`
- `POST /device-assignments`
- `DELETE /device-assignments/:deviceId/agent/:agentId`
- `POST /device-assignments/import`
- `GET /device-assignments/import/template`
- `GET /device-assignments/import-jobs/:jobId` if async import is introduced

## Authorization
Use:

- JWT auth guard
- role guard for `Super Admin` and app admin roles
- app-scope guard or policy checks

Authorization rules:

- Super Admin may specify target app explicitly
- App Admin may only operate inside their own app
- assignee must belong to same app

## Target Database Model

### `gps_devices`
Mapped from `tblgpsdevice`

Suggested entity fields:

- `id`
- `deviceId`
- `imei`
- `type`
- `version`
- `createdAt`
- `createdBy`
- `countryId`
- `appName`
- `simId`
- `status`

### `device_agent_assignments`
Mapped from `tbldeviceagentretailer`

Suggested entity fields:

- `id`
- `deviceId`
- `agentId`
- `retailerId`
- `status`
- `assignedAt`
- `activatedAt`
- `expiresAt`
- `createdAt`
- `updatedAt`
- `createdBy`
- `updatedBy`

Recommended status enum:

- `IN_AGENT_STOCK`
- `ACTIVATED_TO_RETAILER`
- `CLOSED`

### `users`
Mapped from `tbluserinformation`

### `roles`
Mapped from `tblrole`

### `user_roles`
Mapped from `tbluserinrole`

### `apps`
Mapped from `tblappinfo`

## Database Constraints
Add at minimum:

- unique active assignment per `deviceId`
- index on `deviceId`
- index on `agentId`
- index on `retailerId`
- index on `(idApp, username)` or equivalent app-scoped lookup

If partial indexes are available in the chosen database, prefer uniqueness on active stock states only.

## Proposed DTOs

### `DeviceAssignmentListQueryDto`
- `page`
- `pageSize`
- `search`
- `appName`
- `agentId`
- `sortField`
- `sortDirection`
- `assignmentStatus`

### `DeviceAssignmentListItemDto`
- `deviceId`
- `imei`
- `type`
- `version`
- `country`
- `simSerial`
- `phoneNumber`
- `telcoName`
- `appName`
- `createdAt`
- `createdBy`
- `assignedAgentId`
- `assignedAgentUsername`
- `assignmentStatus`
- `isAssignable`

### `AutocompleteAgentDto`
- `id`
- `username`

### `CreateDeviceAssignmentDto`
- `deviceId`
- `agentId`
- `appName`

### `DeleteDeviceAssignmentParamsDto`
- `deviceId`
- `agentId`

### `DeviceAssignmentImportRowDto`
- `rowNumber`
- `imei`
- `agentUsername`

### `DeviceAssignmentImportResultDto`
- `totalRows`
- `successCount`
- `failureCount`
- `results[]`

### `DeviceAssignmentImportRowResultDto`
- `rowNumber`
- `imei`
- `deviceId`
- `agentUsername`
- `status`
- `message`

## API Specification

## 1. List Devices
`GET /device-assignments/devices`

Purpose:

- list devices in a selected app with assignment context

Query:

- `page`
- `pageSize`
- `search`
- `appName`
- `agentId`
- `sortField`
- `sortDirection`
- `assignmentStatus`

Response:

- paginated list
- total count
- normalized assignment status

Implementation note:

- use QueryBuilder or repository methods
- never build SQL with string concatenation

## 2. Agent Autocomplete
`GET /device-assignments/agents/autocomplete`

Query:

- `search`
- `appId` or `appName`

Rules:

- return only Sales Agent users
- cap results
- order by username

## 3. Assign Device
`POST /device-assignments`

Body:

- `deviceId`
- `agentId`
- `appName`

Rules:

- validate app scope
- validate device exists in app
- validate assignee is Sales Agent in app
- reject if active assignment already exists
- record audit metadata

Response:

- created assignment summary

## 4. Unassign Device
`DELETE /device-assignments/:deviceId/agent/:agentId`

Rules:

- mapping must exist
- must still be in `IN_AGENT_STOCK`
- reject when retailer or downstream activation already exists

Response:

- success message and deleted assignment summary if required

## 5. Import Assignments
`POST /device-assignments/import`

Multipart fields:

- `file`
- `appName`

Rules:

- only `.xlsx`
- maximum size defined by config
- validate headers
- parse rows safely
- normalize IMEI text and numeric cell types
- resolve device by authoritative mapping, not `substring(1)`
- process inside transaction batches or as a job
- return row-level results

Recommended behavior:

- synchronous for small files
- async job for large files

## 6. Download Template
`GET /device-assignments/import/template`

Output:

- xlsx with headers
- optional instruction sheet in rewrite

## Domain Service Rules

### Assignment Creation
Service method example:

- `assignDeviceToAgent(command, actor)`

Rules:

- authorize actor
- resolve app context
- load device
- validate assignee
- check for active assignment
- persist assignment
- emit audit event

### Assignment Removal
Service method example:

- `unassignDeviceFromAgent(command, actor)`

Rules:

- authorize actor
- load active assignment
- reject if retailer already linked or status not removable
- soft delete or hard delete based on retention strategy
- emit audit event

### Import Processing
Service method example:

- `importAssignments(file, appContext, actor)`

Rules:

- parse and validate headers
- map rows into typed structure
- validate each row independently
- accumulate row results
- commit valid rows atomically by batch

## Frontend Rewrite Specification

## Angular Feature Design
Use standalone Angular 18 feature areas.

Suggested feature split:

- device assignment list page
- filter toolbar
- agent autocomplete input
- assignment table
- import dialog
- import result dialog

## Routing
Suggested route:

- `/device-assignments`

Route should be lazy loaded and protected by auth and role guards.

## State Management
Recommended approach:

- reactive forms for filters
- Angular signals or a thin RxJS facade store
- typed API client from shared contracts

State to model explicitly:

- selected app
- selected agent
- search
- pagination
- server data
- pending row actions
- import progress
- import results

## UI Behavior

### Filter Area
- app selector visible only when actor can switch apps
- agent autocomplete required for assign action, not necessarily for listing
- search input debounced

### Table Behavior
- server pagination and sorting
- explicit status badge instead of implied checkbox state
- row action checkbox or button only when row is assignable
- disable row while request is pending

### Import Behavior
- modal or drawer upload form
- selected app shown clearly
- file validation before upload
- row-level result summary after processing

## UI Contract Recommendations
Avoid binding row action state by array index.

Use:

- row `deviceId` as stable key
- per-row pending state map keyed by `deviceId`

## Validation Rules In Rewrite

### Request Validation
- non-empty `deviceId`
- numeric or UUID-safe `agentId` depending on schema
- valid `appName` for actor context

### Import Validation
- required headers
- empty row skip rules
- duplicate row detection inside same file
- valid agent username
- valid device identity
- device belongs to target app
- device not already actively assigned

### Cross-Entity Validation
- agent must be Sales Agent
- app of agent and app of device must match
- downstream activation blocks unassign

## Query Behavior For Device List
The rewrite should expose clearer server semantics than the legacy mixed-state list.

Recommended list modes:

- `ALL`
- `UNASSIGNED`
- `ASSIGNED_TO_SELECTED_AGENT`
- `ASSIGNED_TO_OTHER_AGENT`
- `ACTIVATED`

This removes ambiguity from checkbox-only representation.

## Migration Notes

### Legacy Route Mapping
- `admin/getAllGpsDevicesNew` -> `GET /device-assignments/devices`
- `admin/getAutocompleteSalesAgentNew` -> `GET /device-assignments/agents/autocomplete`
- `admin/assignDevice` -> `POST /device-assignments` and `DELETE /device-assignments/:deviceId/agent/:agentId`
- `admin/assignDeviceByExcelNew` -> `POST /device-assignments/import`
- `admin/downloadAssignDeviceExcelTemplate` -> `GET /device-assignments/import/template`

### Legacy Data Preservation
If current downstream modules still rely on `tbldeviceagentretailer`, either:

- keep the same table and wrap it with stronger service logic
- or introduce a new normalized table and migrate downstream consumers together

The first option is lower risk for phased rollout.

## Testing Requirements

### Backend
- unit tests for policy and validation rules
- repository tests for list query correctness
- integration tests for assign and unassign endpoints
- import tests for valid, duplicate, malformed, and cross-app rows

### Frontend
- component tests for filter behavior
- table interaction tests
- import dialog validation tests
- API contract tests against mock responses

### End-to-End
- assign device success
- assign device duplicate failure
- unassign allowed
- unassign blocked after retailer activation
- import with partial success
- app-scope restriction enforcement

## Implementation Sequence

1. Define shared contracts and enums.
2. Implement backend entities, repositories, and policies.
3. Implement list, autocomplete, assign, and unassign endpoints.
4. Implement Angular list page and row actions.
5. Implement import endpoint and dialog workflow.
6. Add audit logging and richer status handling.
7. Run parity validation against legacy behavior before cutover.

## Acceptance Criteria
The technical rewrite is acceptable when:

- all business rules in the business specification are enforced server-side
- app scope is guaranteed by policy and query layer
- list and assignment APIs are typed and test-covered
- import provides row-level validation results
- Angular UI no longer depends on DataTables or index-based row mutation
- the feature can live as an isolated vertical slice inside the Nx monorepo
