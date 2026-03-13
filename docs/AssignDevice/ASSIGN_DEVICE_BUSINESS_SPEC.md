# Assign Device Business Specification

## Document Purpose
This document describes the business intent, operational flow, actor responsibilities, and core rules for the `AssignDevice` feature in the legacy GPScanner system.

It is written to support a rewrite into an Nx monorepo where:

- `GPScannerAdmin` becomes an Angular 18 admin application
- `GPScannerAPI` becomes a NestJS API using TypeORM

This specification is business-facing first. It explains what the feature must do and why, independent of legacy AngularJS or Express implementation details.

## Feature Summary
`AssignDevice` is the stock allocation module that moves a GPS device from unassigned inventory into a Sales Agent's controlled stock.

It is the first operational assignment step in the channel flow:

`Application/Tenant -> Sales Agent -> Retailer -> End Activation`

The module does not activate the device for a retailer and does not attach the device to a vehicle. It only establishes that the device is now held by a specific Sales Agent.

## Business Objective
The business objective of the module is to:

- maintain controlled distribution of GPS devices
- ensure every assigned device has a responsible Sales Agent
- keep assignments separated by app or tenant
- support both single-device and bulk operational assignment
- prevent invalid stock movement and duplicate allocation
- provide a reliable starting point for downstream modules such as retailer activation, licence assignment, and device deployment

## Business Scope
The module covers:

- viewing assignable GPS devices
- filtering devices by app and search text
- searching valid Sales Agents
- assigning one device to one Sales Agent
- unassigning a device from a Sales Agent when still in agent stock
- bulk assignment through Excel import
- downloading an approved Excel template

The module does not cover:

- assigning devices directly to retailers
- vehicle binding
- licence activation
- stock transfer between apps
- device provisioning or hardware registration

## Business Actors

### Super Admin
Can:

- work across applications
- choose the app context before assignment
- search agents within the chosen app
- assign and unassign devices
- import bulk assignments
- download the import template

### App Admin
Can:

- work only inside the current app context
- search agents within that app
- assign and unassign devices
- import bulk assignments for the current app
- download the import template

### Sales Agent
Is the business recipient of the assignment.

The Sales Agent receives stock responsibility for the device but does not perform the admin assignment in the legacy flow.

### Operations Team
Uses the module for inventory distribution, stock correction, rollout preparation, and onboarding.

## Core Business Concepts

### Device
A GPS hardware unit identified operationally by `DeviceId`.

The Excel import currently uses the `IMEI` column, but the actual assignment record is created against the internal business device key derived as `DeviceId`.

### Unassigned Device
A device present in the device master table but not yet attached to a Sales Agent in the active assignment table.

### Agent-Held Device
A device that has an entry in `tbldeviceagentretailer` with:

- `agentId` populated
- `retailerId` empty

This means the device is in Sales Agent stock.

### Activated or Sold Device
A device with an assignment row where `retailerId` is populated.

This means the device has already moved beyond agent stock into the next business stage and should not be freely unassigned from this module.

### App / Tenant
The business application partition identified by `AppName` and `idApp`.

All assignment activity must stay inside the correct app scope.

## Business Flow Position
`AssignDevice` is upstream of other assignment modules.

Typical downstream sequence:

1. Device is registered in device master.
2. Device is assigned to a Sales Agent in `AssignDevice`.
3. Device may later be linked to a retailer in `AssignAgentRetailer`.
4. Device may later participate in licence, vehicle, or activation flows.

## Business Outcomes
Successful assignment means:

- the device becomes part of the Sales Agent's stock
- the agent is accountable for the device
- downstream activation can proceed
- operational reporting can show current stock ownership

Successful unassignment means:

- the device returns to unassigned stock
- the device is again available for future assignment
- no downstream activation was yet completed for that device

## Business Capabilities

## 1. View Device Inventory

### Purpose
Allow administrators to review assignable devices for a specific app.

### Business Value
Supports stock visibility and controlled allocation.

### Visible Device Data
The legacy screen exposes at least:

- Device ID
- Type
- IMEI
- Version
- Country
- SIM serial
- Phone number
- Telco
- App name for Super Admin
- Created date/time
- Created by
- current assignment indicator via checkbox state

## 2. Search and Filter Devices

### Purpose
Help operations teams find devices quickly.

### Current Filter Modes

- free-text search across device and SIM metadata
- app filter for Super Admin
- agent context selection

### Business Effect of Agent Selection
When an agent is selected, the UI shows which listed devices are already assigned to that agent and blocks practical reassignment logic through backend validation.

## 3. Search Sales Agents

### Purpose
Ensure devices can only be assigned to valid Sales Agent users.

### Business Rule
Only users with the `Sales Agent` role in the selected app are valid assignees.

## 4. Assign a Device to a Sales Agent

### Purpose
Allocate device stock to a responsible Sales Agent.

### Business Result
A new assignment record is created with:

- Sales Agent
- Device ID
- assignment timestamp

### Business Constraints

- the device must exist in the selected app
- the Sales Agent must exist
- the Sales Agent must belong to the correct app
- the device must not already be assigned

## 5. Unassign a Device

### Purpose
Reverse an earlier agent stock assignment when the device has not yet progressed downstream.

### Business Result
The active agent-device mapping is removed.

### Business Constraints

- the mapping must exist for the selected agent and device
- unassignment is blocked if the device has already been activated for a retailer

## 6. Bulk Assign by Excel

### Purpose
Support large operational stock allocation in a single action.

### Typical Use Cases

- onboarding a new group of Sales Agents
- inventory rollout by app
- warehouse stock distribution
- correcting manual backlog

### Current Template Columns

- `IMEI`
- `Assign To Username`

### Business Interpretation
Each row means: assign the listed device to the listed Sales Agent inside the selected app context.

## 7. Download Template

### Purpose
Standardize import format and reduce operator error.

## Business Rules

### 1. Single Active Agent Assignment Rule
A device cannot be actively assigned to more than one Sales Agent at the same time.

### 2. App Boundary Rule
Assignment must remain inside the selected app or tenant.

### 3. Valid Assignee Rule
Only a user with the `Sales Agent` role is a valid assignment target.

### 4. Existing Device Rule
Only a device that exists in the selected app can be assigned.

### 5. Activated Device Protection Rule
If the device has already progressed to retailer activation, it must not be unassigned through this module.

### 6. Explicit Agent Selection Rule
An individual assignment action requires a selected Sales Agent context.

### 7. Import Format Rule
Bulk import must follow the approved template structure and include at least one valid data row.

### 8. Duplicate Prevention Rule
Bulk import must not silently create duplicate assignments for the same device.

### 9. Partial Success Rule
Bulk import may complete with mixed results, where some rows succeed and some fail.

## Business States

### State 1: In Inventory
Device exists but has no active Sales Agent assignment.

### State 2: Assigned to Sales Agent
Device is in agent stock.

### State 3: Activated to Retailer
Device has moved beyond agent stock and should no longer be freely unassigned here.

These states should be modeled explicitly in the rewrite instead of being inferred only from nullable columns.

## Operational Pain Points in Legacy System

- App and role boundaries are enforced inconsistently between list view, single assign, and Excel import.
- Bulk import uses fragile IMEI parsing and can mis-handle formatted values.
- The UI mixes device assignment state with row-index-based checkbox binding.
- The list endpoint exposes already-assigned devices and relies on backend rejection instead of clear availability semantics.
- Legacy success messaging is minimal and does not provide row-level import feedback to operators.

## Rewrite Business Requirements
The Nx rewrite should preserve the business outcomes while improving clarity and control.

Required improvements:

- explicit assignment statuses
- consistent app-scoped authorization
- row-level import results
- clearer distinction between assignable, assigned, and activated devices
- audit history for assign, unassign, and import actions
- stronger operator feedback for validation failures

## Success Criteria For Rewrite
The rewritten module is acceptable when:

- admins can assign devices without ambiguity
- app isolation is guaranteed
- duplicate assignment is prevented at both application and database levels
- unassignment cannot break downstream activated records
- bulk import is reliable, validated, and auditable
- the feature is modular enough to be implemented cleanly in an Nx workspace and reused by downstream assignment domains
