# Order Service Controller (`controllers/orderservice.js`)

Mounted in `server.js` as:

`app.use("/orderservice", require("./controllers/orderservice"));`

So all routes below are prefixed with `/orderservice`.

## Overview

This controller provides endpoints for:

- Listing Order Service records (web + mobile variants)
- Creating and renewing Order Service entries
- Updating device, dates, status, and remarks on an order
- Exporting Order Service lists to Excel
- Creating an order service + vehicle record via JWT-authenticated call (`/SaveOrderService`)
- A daily scheduled job (8 PM) that expires orders and wallet transactions

## Important runtime dependencies

`controllers/orderservice.js` assumes several globals are already available (not `require()`’d in this file), including (non-exhaustive):

- `express`, `models`, `connection` (SQL), `jsonParser`
- `jwt`, `TokenKey`, `getToken`, `InvalidToken`
- `schedule` (node-schedule), `nodeExcel`, `moment`, `moment-timezone` (as `momentz`)
- `funAuditLog`, `connectionbikedata`
- `Commonfunction` (`./common.js`)

## Routes (summary)

| Method | Path | Purpose |
|---|---|---|
| GET | `/GetAllDeviceId` | List device IDs (optionally by app/user) |
| GET | `/GetAllCustomer` | List customers (email + id), optionally by app |
| GET | `/GetAllOrderService` | DataTables-style list of order services (includes order details) |
| GET | `/GetAllOrderServiceNew` | Newer list endpoint (admin-aware filtering; `OrderTotal` overwritten with device-count) |
| GET | `/GetAllOrderServiceMobile` | Mobile paging list (25/page) |
| GET | `/GetOrderServiceStatus` | List possible order service statuses |
| POST | `/CreateOrderService` | Create an order service (cash) and update vehicle renewal date |
| GET | `/RenewOrderService` | Create a new order from an existing one and mark old as deleted |
| GET | `/UpdateDevice` | Update order’s device ID + amounts |
| GET | `/UpdateOrderServiceDates` | Update `CreatedOnUtc` and recompute `ExpiryDate` (+1 year) |
| GET | `/ChangeStatus` | Change order status (and item status if present) |
| GET | `/ExportOrderService` | Export order services to `OrderService.xlsx` |
| GET | `/ExportOrderServiceNew` | Export (new format) to `OrderService.xlsx` |
| POST | `/SaveOrderService` | JWT-authenticated “create order service + vehicle” flow |
| GET | `/UpdateRemarkById` | Update admin remark on an order |

## Endpoint details

### GET `/GetAllDeviceId`

Query params:

- `idApp` (optional, number): filters by `tblappinfo.id`
- `idUser` (optional, number): filters by `tblvehicle.iduser`

Response: array of `{ deviceid: string }`.

Note: builds SQL by string concatenation.

### GET `/GetAllCustomer`

Query params:

- `idApp` (optional, number): filters `tbluserinformation.idApp`

Response: array of `{ email: string, id: number }` (grouped by `tbluserinformation.id`).

### GET `/GetAllOrderService`

Intended for DataTables-like calls (uses `req.query.columns`, `req.query.order`, `req.query.search`, `req.query.start`, `req.query.length`, `req.query.draw`).

Filters:

- `search`: applied as `LIKE` across requested columns (special-cases `AppName`, `Email`, `UserName`)
- `StartDate`/`EndDate`: filters by `ExpiryDate` and/or `CreatedOnUtc` (UTC formatted via `convertdateUTCformat`)
- `Status`: `OrderStatusId`
- `Type` / `idApp`: `SubscriptionTransactionId`
- `Country`: matches `ShippAddress1`

Includes (Sequelize `include`):

- `tblorderservicestatus` (`id`, `OrderStatus`)
- `tblorderserviceitem` (`id`, `ProductName`, `Quantity`, `UnitPriceInclTax`)
- `tbluserinformation` (`id`, `email`, `username`, `country`, `ProfileName`)
- `tblappinfo` (`id`, `AppName`)

Response shape:

```json
{
  "draw": 1,
  "LastPage": 123,
  "recordsTotal": 123,
  "recordsFiltered": 123,
  "data": [ ... ]
}
```

### GET `/GetAllOrderServiceNew`

Similar to `/GetAllOrderService`, but:

- Date filtering only applies to `CreatedOnUtc` (expiry-date filters are commented out)
- Adds user-role lookup (via `tbluserinrole` + `tblrole`) to decide whether the requester is “admin”
  - If `IdUser` is missing, it treats the request as admin
  - If not admin, it forces filtering to the requesting user (`tbluserinformation.id = IdUser`)
- `Country` filter applies to `tbluserinformation.country` (via `search1`)
- Optional `DeviceId` filter applies to `OrderNotes` (`LIKE %DeviceId%`)
- Before returning, it overwrites each row’s `OrderTotal` with `row.OrderNotes.split(',').length` (device count)

Query params used (in addition to DataTables params): `StartDate`, `EndDate`, `Status`, `Type`, `idApp`, `Country`, `DeviceId`, `IdUser`.

### GET `/GetAllOrderServiceMobile`

Query params:

- `page` (number): used as `offset = page * 25`
- `search` (optional): applied to several string fields via `LIKE`
- `Status` (optional, number > 0): `OrderStatusId`
- `idApp` (optional): `SubscriptionTransactionId`
- `IdUser` (optional): `CustomerId`

Response: array of orders including `tblorderservicestatus`.

### GET `/GetOrderServiceStatus`

Response: full list from `tblorderservicestatus`.

### POST `/CreateOrderService`

Body params (JSON):

- `Country` (string)
- `UserId` (number)
- `DeviceId` (string) — stored in `OrderNotes`
- `UserName` (string) — stored in `CreatedBy`
- `ProductTypeId` (number) — stored in `SubscriptionTransactionId`

Behavior:

- Computes `OrderTotal` via `GetCharges(Country, ProductTypeId, false, cb)`
- Creates `tblorderservice` with:
  - `CreatedOnUtc = now`, `ExpiryDate = now + 1 year`, `OrderStatusId = 1`, `PaymentMethodSystemName = "CASH"`, etc.
- Creates one `tblorderserviceitem` record
- Looks up `tblvehicle` by `deviceid` and, if found, updates `renewaldate` to the order expiry date and updates Redis via `Commonfunction.UpdateVehicleRedis`

Success response:

```json
{ "success": true, "message": "Order Service placed successfully...", "orderId": 123, "data": { ... } }
```

### GET `/RenewOrderService`

Query params:

- `id` (number): existing `tblorderservice.id`

Behavior:

- Loads the existing order + its `tblorderserviceitem`
- Creates a new order with:
  - new `PurchaseOrderNumber`, `CreatedOnUtc = now`, `ExpiryDate = now + 1 year`
  - copies `OrderTotal`, `OrderNotes`, `SubscriptionTransactionId`, etc.
- Creates a new `tblorderserviceitem`
- Marks the original order as `Deleted = true` and `OrderStatusId = 3`
- Updates `tblvehicle.renewaldate` for `deviceid = old.OrderNotes` (if vehicle exists)

### GET `/UpdateDevice`

Query params:

- `id` (number): order id
- `DeviceId` (string): new device id (stored in `OrderNotes`)
- `OrderTotal` (number/string): updates order totals + item prices

### GET `/UpdateOrderServiceDates`

Query params:

- `id` (number): order id
- `CreatedOnUtc` (date string): new created date

Behavior:

- Sets `CreatedOnUtc` and sets `ExpiryDate = CreatedOnUtc + 1 year`
- Updates related vehicle `renewaldate` for `deviceid = order.OrderNotes`

### GET `/ChangeStatus`

Query params:

- `id` (number): order id
- `status` (number): new `OrderStatusId`

Behavior:

- Updates `tblorderservice.OrderStatusId`
- Attempts to update `tblorderserviceitem.idOrderStatus` for the same order

### GET `/ExportOrderService`

Query params supported: `search`, `StartDate`, `EndDate`, `Status`, `Type`, `idApp`, `Country`.

Response: an Excel attachment named `OrderService.xlsx`.

Export columns:

- No, Order No, Type (AppName), Email, Created Date, Expiry Date, Order Total, Device, Country, Status

### GET `/ExportOrderServiceNew`

Query params supported: `search`, `StartDate`, `EndDate`, `Status`, `Type`, `idApp`, `Country`, `DeviceId`, `IdUser`, `IsSalesAgent`, `IsAdmin`, `TimeZone`.

Differences vs old export:

- Date filtering only applies to `CreatedOnUtc` (expiry-date filters are commented out)
- `Country` filter applies to `tbluserinformation.country` (via `search1`)
- Optional `DeviceId` filter applies to `OrderNotes`
- Optional `IdUser` filter applies to `tbluserinformation.id`
- Conditional columns:
  - Omits `Email` when `IsSalesAgent=true`
  - Adds `Admin Remark` when `IsAdmin=true`
- Uses timezone formatting: `momentz.utc(CreatedOnUtc).tz(TimeZone)`

### POST `/SaveOrderService`

Auth:

- Requires a JWT token extracted via `getToken(req.headers)`
- Decodes via `jwt.decode(token, TokenKey)` and validates against `tbluserinformation` by matching `username` + `password`

Body params (JSON) used:

- `UserName` (string): **email** of the target customer user
- `idApp` (number): app id for customer lookup
- `DeviceId` (string)
- `AppName` (string)
- `Name` (string): vehicle name
- `idType` (number): vehicle type id

Behavior (happy path):

- Finds customer user by `email=UserName` and `idApp`
- Finds GPS device by `DeviceId` + `AppName`
- Calls `CreateOrderServiceGlobal(country, userId, deviceId, username, idApp, cb)` (defined elsewhere)
- Creates or updates `tblvehicle` for this device and updates Redis; also writes audit logs

Responses include:

- `{ success: false, message: "Invalid User Name....." }`
- `{ success: false, message: "Invalid Device Id....." }`
- `InvalidToken` (when token missing/invalid)

### GET `/UpdateRemarkById`

Query params:

- `id` (number): order id
- `Remark` (string): new remark text

Response:

- `{ success: true, message: "Remark Updated Successfully" }` or failure message.

## Scheduled expiry job (daily 8 PM)

This controller registers a `node-schedule` job that runs every day at 20:00 (server local time):

- `ExpireOrderService()`: finds orders with `ExpiryDate < now` and sets `OrderStatusId = 5` (and `tblorderserviceitem.idOrderStatus = 5` when present)
- `ExpireWalletTransaction()`: finds wallet transactions with `ExpiryDate < now` and sets `IsPaymentSuccess = 3`

## Helper functions (local)

- `convertdateUTCformat(date, flg)`: returns UTC date string at `00:00:00` (default) or `23:59:59` (`flg == 2`)
- `AddDate(date, offset, offsetType)`: adds a year/month/day
- `GetCharges(Country, ProductTypeId, IsRenew, callback)`: totals product attribute `PriceAdjustment` values for a “Renew Price” product
- `GetExpiryProductByName(ProductTypeId, callback)`: finds product named `"Renew Price"` with `ProductTypeId`
- `GetProductAttributes(productId, Country, callback)`: loads product attributes and selects values where `Country == productattribute.Name`

