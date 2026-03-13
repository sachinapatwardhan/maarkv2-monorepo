# Assign Device Documentation

## Purpose
`AssignDevice` is the stock-allocation feature that assigns GPS devices to Sales Agents inside a selected app or tenant.

It sits between device master creation and downstream channel activation flows such as retailer assignment and licence/device enablement.

## Existing System Scope

### Frontend
- Project: `GPScannerAdmin`
- Module: `src/app/main/AssignDevice`
- Stack: AngularJS 1.x, Angular Material, Angular DataTables

### Backend
- Project: `GPScannerAPI`
- Controller: `controllers/admin.js`
- Stack: Express, Sequelize, raw SQL, `formidable`, `xlsx`

## Verified Legacy Capabilities
- list devices with server-side pagination and search
- filter by app for Super Admin
- autocomplete Sales Agents by app
- assign and unassign a single device
- download Excel template
- bulk assign devices from Excel

## Key Legacy Endpoints
- `GET /admin/getAllGpsDevicesNew`
- `GET /admin/getAutocompleteSalesAgentNew`
- `POST /admin/assignDevice`
- `POST /admin/assignDeviceByExcelNew`
- `GET /admin/downloadAssignDeviceExcelTemplate`

## Main Business Rules
- a device can only have one active assignment at a time
- assignment must stay inside the correct app scope
- assignee must be a `Sales Agent`
- unassign is blocked once the device is already activated downstream for a retailer
- bulk import must follow the approved Excel template

## Rewrite Documentation
The detailed rewrite-ready documents are now split into business and technical specifications:

- Business specification: `Documentation/Assignments/ASSIGN_DEVICE_BUSINESS_SPEC.md`
- Technical specification: `Documentation/Assignments/ASSIGN_DEVICE_TECHNICAL_SPEC_NX.md`

## Rewrite Target
The intended target architecture is:

- Angular 18 admin app in Nx
- NestJS API in Nx
- TypeORM entities and repositories
- shared DTO/contracts libraries
- explicit domain module for device assignment
