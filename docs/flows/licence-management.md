# Licence Management Flow (maark-web + web-api)

This document describes the current “Renew Management” (licence listing, renewal, export, and email notifications) flow across `maark-web` and `web-api`.

## Code map

- UI module (Angular): `maark-web/src/modules/licences`
- UI API clients (Angular services): `libs/shared-services/src/lib/billings-api.service.ts`, `libs/shared-services/src/lib/vehicles-api.service.ts`
- Backend module (NestJS): `web-api/src/modules/billings`
- Supporting backend endpoint (expired vehicles by user): `web-api/src/modules/vehicles/vehicles.controller.ts`
- DB entity: `libs/shared-database/src/lib/entities/Tbllicencemanager.ts`
- DTOs: `libs/shared-dtos/src/billings/*.ts`

## Permissions (maark-web)

The left navigation shows **Billing → Renew Management** only when the user has:

- `RENEW-MANAGEMENT.MENU` (menu visibility)

Screens/actions additionally check:

- `RENEW-MANAGEMENT.LISTING` (page visibility)
- `RENEW-MANAGEMENT.CREATE` / `RENEW-MANAGEMENT.UPDATE` / `RENEW-MANAGEMENT.DELETE` (action flags; some may not be implemented)

## UI routes (maark-web)

Defined in `maark-web/src/modules/licences/licences-routing.module.ts`:

- `pages/licences/list` → `ListLicencesComponent` (listing / search / export / email)
- `pages/licences/edit/:id` → `RenewLicencesComponent` (renew for a single user; `:id` is treated as `idUser`)

## Flow: List licences (Renew Management listing)

Entry point:

- Side-nav click → `goToRenewList()` → route `pages/licences/list`

Data loading:

- `ListLicencesComponent.loadData()` builds a `QueryRequestDto`:
  - `filtersJson` always includes `idApp = <current appId>`
  - optional filters:
    - device: `gpsDevice.deviceId like ...`
    - user: `user.email like ...`
    - distributors: `distributor.id in ...`
  - `paginationJson`: `{ page, limit }`
  - `propertyJson` (optional): `{ "name": "licenceStatus", "value": "Expired|ExpiringSoon|Active" }`
- Calls `BillingsApiService.getAllLicences()` → `GET /billings/get-licences`

Actions from the listing:

- Download Excel: `BillingsApiService.downloadLicencesExcel()` → `GET /billings/download-licences` (blob download)
- Send email notification (selected rows): `BillingsApiService.sendEmailNotification()` → `POST /billings/SendEmailNotification`
- Renew for a user: navigates to `pages/licences/edit/:id` (the template passes an `id` that the renew screen treats as `idUser`)

Mermaid (listing + export):

```mermaid
sequenceDiagram
  actor Admin as Admin User
  participant Web as maark-web
  participant API as web-api
  participant DB as DB

  Admin->>Web: Open Billing → Renew Management
  Web->>API: GET /billings/get-licences?filters=...&pagination=...&propertyJson=...
  API->>DB: Query tbllicencemanager + joins, apply filters/pagination
  DB-->>API: rows
  API-->>Web: MultiResponseDto(result, resultCount)

  Admin->>Web: Download Excel
  Web->>API: GET /billings/download-licences?filters=...&propertyJson=...
  API->>DB: Query rows (no pagination)
  API-->>Web: Stream xlsx (renew.xlsx)
```

## Flow: Renew licences for a user

Entry point:

- From the listing, navigate to `pages/licences/edit/:idUser`

Load expired/expiring vehicles for that user:

- `RenewLicencesComponent` reads `idUser` from the route param `:id`
- Calls `VehiclesApiService.getAllVehicleExpirebyUser(idUser)` → `GET /vehicles/GetAllVehicleExpirebyUser?idUser=...`

Submit renew:

- User selects rows and enters a required `remark`
- UI builds `RenewLicenceRequestDto` and calls `BillingsApiService.renewLicences()` → `POST /billings/SaveOrderServiceRenew`

Mermaid (renew):

```mermaid
sequenceDiagram
  actor Admin as Admin User
  participant Web as maark-web
  participant API as web-api
  participant DB as DB

  Admin->>Web: Open Renew screen for user (idUser)
  Web->>API: GET /vehicles/GetAllVehicleExpirebyUser?idUser=123
  API->>DB: Query vehicles/licences for idUser
  DB-->>API: rows
  API-->>Web: MultiResponseDto(result)

  Admin->>Web: Select devices + enter remark + Submit
  Web->>API: POST /billings/SaveOrderServiceRenew (RenewLicenceRequestDto)
  API->>DB: Begin transaction
  API->>DB: Create Tblorderservice + Tblorderserviceitem
  API->>DB: Update Tbllicencemanager.expiryDate (+ months)
  API->>DB: Update Tblvehicle.renewaldate
  API->>DB: Commit
  API-->>Web: SingleResponseDto(orderId, purchaseOrderNumber)
```

### Backend renewal rules (web-api)

Implemented in `web-api/src/modules/billings/billings.service.ts` (`saveOrderServiceRenew`):

- Requires JWT auth (`JwtAuthGuard`) and uses `req.user` as the actor.
- Validates:
  - `lstProduct` is present and non-empty
  - actor user exists (`Tbluserinformation`)
  - customer exists (`Tbluserinformation`)
  - each `deviceId` exists in `Tblgpsdevice`
  - device is linked to an agent/retailer/distributor (`Tbldeviceagentretailer`)
  - device and SIM are not terminated/spoiled
- Creates:
  - `Tblorderservice` (order header)
  - `Tblorderserviceitem` rows (one per product/device)
- Updates licence expiry:
  - loads `Tbllicencemanager` by `licenceId` values from `lstProduct`
  - computes months to add from the **stored** `licence.licenceRenewalType` (`Monthly=1`, `Quarterly=3`, `Yearly=12`)
  - updates `Tbllicencemanager.expiryDate` and `Tblvehicle.renewaldate`

Important integration note:

- `saveOrderServiceRenew` updates licences by `licenceId` values in `dto.lstProduct`.
- `maark-web/src/modules/licences/renew-licences/renew-licences.component.ts` currently builds `lstProduct` without setting `licenceId`/`licenceNo`/`productId`.
- If your `/vehicles/GetAllVehicleExpirebyUser` payload contains these fields, they must be forwarded in `prepareProductsForRenew()` for renewal to reliably update the correct `Tbllicencemanager` records.

## Flow: Send renewal email notification

From the listing screen:

- UI builds `SendRenewEmailDto` (`idApp`, `lstRenewalList[]`) from selected rows.
- Calls `POST /billings/SendEmailNotification`.

Backend behavior (`web-api/src/modules/billings/billings.service.ts` → `sendRenewEmail`):

- Looks up email template by name: `Renew Device Email` (via `EmailTemplateService`).
- Looks up SMTP settings in `TblEmailSettingSys` for the relevant `idApp`.
- Groups rows by `(idUser, idApp)` and sends **one email per group**.
- Uses `nodemailer` to send.
- Writes audit logs via `AuditLogService`.
- Returns success only if all groups succeed; otherwise returns failure details.

Mermaid (email):

```mermaid
sequenceDiagram
  actor Admin as Admin User
  participant Web as maark-web
  participant API as web-api
  participant DB as DB
  participant SMTP as SMTP Server

  Admin->>Web: Select rows → Send Email
  Web->>API: POST /billings/SendEmailNotification (SendRenewEmailDto)
  API->>DB: Load template "Renew Device Email"
  API->>DB: Load SMTP settings for idApp(s)
  API->>SMTP: Send grouped email(s)
  API->>DB: Write audit log(s)
  API-->>Web: SingleResponseDto(sentCount / failures)
```

## API surface (web-api)

All endpoints below are protected with `JwtAuthGuard`.

### Billing / licence listing & actions

From `web-api/src/modules/billings/billings.controller.ts`:

- `GET /billings/get-licences`
  - Query params:
    - `filters` (JSON string array of `FilterCriteria`)
    - `pagination` (JSON string for `{ page, limit }`)
    - `propertyJson` (JSON string for `PropertyFilter`, currently used for `licenceStatus`)
- `GET /billings/download-licences`
  - Query params:
    - `filters`
    - `propertyJson`
  - Streams an `.xlsx` file named `renew.xlsx`
- `POST /billings/SaveOrderServiceRenew`
  - Body: `RenewLicenceRequestDto`
- `POST /billings/SendEmailNotification`
  - Body: `SendRenewEmailDto`

Note:

- `BillingsApiService.getOne()` calls `GET /billings/getOne`, but there is no matching route in `BillingsController` at the moment (likely unused/out-of-date).

### Supporting endpoint (used by renew UI)

From `web-api/src/modules/vehicles/vehicles.controller.ts`:

- `GET /vehicles/GetAllVehicleExpirebyUser?idUser=<number>`

## Status calculation

Licence status is derived from `ExpiryDate` (days remaining):

- `Expired` (days <= 0)
- `ExpiringSoon` (0 < days <= 30)
- `Active` (days > 30)

See:

- `libs/shared-database/src/lib/entities/Tbllicencemanager.ts` (`licenceStatus`)
- `web-api/src/modules/billings/billings.service.ts` (`computeLicenceStatus`, and SQL filter in `applyFilterLicenceStatus`)
