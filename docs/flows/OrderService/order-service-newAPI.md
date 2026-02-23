# Order Service Module (web-api)

This document describes the NestJS + TypeORM **Order Service** module in `web-api`.

## Code map

- Module: `web-api/src/modules/orderService/orderService.module.ts`
- Controller: `web-api/src/modules/orderService/orderService.controller.ts`
- Service: `web-api/src/modules/orderService/orderService.service.ts`
- Core entities:
  - `libs/shared-database/src/lib/entities/Tblorderservice.ts`
  - `libs/shared-database/src/lib/entities/Tblorderservicestatus.ts`
  - `libs/shared-database/src/lib/entities/Tbluserinformation.ts`
  - `libs/shared-database/src/lib/entities/Tblappinfo.ts`
- Generic filter helpers (used by `getAll`):
  - `web-api/src/services/generic-query.service.ts`

## Base path / auth

- `web-api/src/main.ts` sets a global prefix `api`, so routes are under `/api/...`.
- `OrderServiceController` uses `@Controller('orders')`, so it is mounted under `/api/orders`.
- Endpoints are guarded with `JwtAuthGuard`.

## Endpoints

### GET `/api/orders/getAll`

Purpose: main listing endpoint used by `maark-web`. Supports generic `filters` + `pagination` + `sort` query params and returns a simplified mapped list.

Query params:

- `filters`: JSON string array of `FilterCriteria`
- `pagination`: JSON string `{ "page": number, "limit": number }`
- `sort`: JSON string array of `SortCriteria` (`{ field: string, order: "ASC" | "DESC" }`)

QueryBuilder joins (aliases):

- `order.orderStatus` → `status`
- `order.customer` → `user`
- `order.app` → `app`
- `user.userRoles` → `userInRoles` → `role` (RBAC lookup)

RBAC scoping (IdUser filter):

- If a filter with `field: "IdUser"` (or `"idUser"`) is present, the service loads that user’s roles.
- If the user is **not** in an admin role (`Super Admin`, `Admin`, `HC CARGO`, `Navi Track`, `DoTracks`), the query is forced to: `user.id = IdUser`.

Date filtering (`createdOnUtc`):

- If the filter value is a date-only string (`YYYY-MM-DD`), the service converts it to UTC boundaries:
  - `gte`/`gt` → UTC start of day (`00:00:00.000Z`)
  - `lte` → UTC end of day (`23:59:59.999Z`)
  - `lt` → UTC start of day
- Recommended “between dates” pattern is:
  - `createdOnUtc >= YYYY-MM-DD`
  - `createdOnUtc < (endDate + 1 day)`

Field aliases (client-friendly → DB-backed fields):

- `status.name` / `status.OrderStatus` → `status.orderStatus`
- `app.name` / `app.AppName` → `app.appName`

Country filtering:

- `user.country` matches `tbluserinformation.country` which is stored as a **string name** (example: `"India"`, `"United States"`).
- If the client sends numeric IDs, it will not match unless the DB stores numeric codes as strings.

Response:

- `MultiResponseDto`:
  - `data.result`: mapped rows
  - `data.resultCount`: total (pre-pagination)

Row mapping notes:

- `orderTotal` is overwritten to device count derived from `orderNotes`:
  - `orderNotes.split(',').length` (comma-separated device list)

Example:

```text
GET /api/orders/getAll
  ?filters=[{"field":"status.name","operator":"in","value":"Paid","combine":"and"}]
  &pagination={"page":1,"limit":25}
  &sort=[{"field":"createdOnUtc","order":"DESC"}]
```

### GET `/api/orders/statuses`

Purpose: returns distinct order service statuses for dropdown filters.

- Reads `DISTINCT Tblorderservicestatus.orderStatus`.

### GET `/api/orders/GetAllOrderServiceNew` (legacy/DataTables)

Purpose: compatibility endpoint matching the old Express/Sequelize “DataTables” response shape.

Inputs:

- DataTables params: `columns[...]`, `order[...]`, `search`, `start`, `length`, `draw`
- Business filters: `StartDate`, `EndDate`, `Status`, `Type`, `idApp`, `Country`, `DeviceId`, `IdUser`

Output shape:

- `{ draw, LastPage, recordsTotal, recordsFiltered, data }`

Row mapping:

- Returns nested objects (`tblorderservicestatus`, `tbluserinformation`, `tblappinfo`) to match legacy client expectations.
- Overwrites `OrderTotal` with device-count derived from `OrderNotes` (legacy behavior).

## Timezone handling

The database column is named `CreatedOnUtc` and is treated as UTC.

- The TypeORM MySQL connection sets `timezone: 'Z'` in `libs/shared-database/src/lib/typeorm-config.module.ts` so MySQL `DATETIME` values are interpreted consistently.

