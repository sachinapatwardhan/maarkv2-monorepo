# Order Service module (`app.orderservice`)

This document explains how the **Order Service** screen works in GPScannerAdmin (AngularJS 1.x + Angular Material + angular-datatables).

## Entry points

- Route/state: `app.orderservice` → `GET /#/orderservice`
  - Config: `src/app/main/OrderService/OrderService.module.js`
  - Template: `src/app/main/OrderService/OrderService.html`
  - Controller: `src/app/main/OrderService/OrderService.controller.js` (`OrderServiceController as vm`)

## High-level UI behavior

`OrderService.html` is split into 2 modes controlled by `$scope.flag`:

1. **List/Search mode** (`ng-show="!flag"`)
   - Filters: Type (Super Admin only), Start/End date, Status, Country, Email (conditional), Device ID (Super Admin only), free-text Search.
   - Results: server-side DataTable (`orderservice/GetAllOrderServiceNew`) showing totals (`TotalOrder`, `TotalOrderTotal`) and per-row actions.
2. **Add/Renew mode** (`ng-show="flag"`)
   - Select a user email via autocomplete, load expiring vehicles, select which to renew, compute total, then `Save` (checkout).

A third “detail” section is toggled via `$scope.ShowDtl` to update an order’s **Created Date** (`UpdateOrderServiceDates`).

## Role-based behavior

Role and user context are loaded on controller start:

- `$rootScope.UserRoles` and `$rootScope.UserId` from `$cookieStore`
- `$rootScope.idApp` and `$rootScope.AppName` from `localStorage`

Main differences:

- **Super Admin**
  - Sees `Type`, `Email`, and `Device ID` filters in the list view.
  - List table includes `Email` column and `Action` column.
- **Non–Super Admin**
  - Search is scoped to the current app/user (`idApp`, `IdUser`) in the DataTable AJAX request.
  - Email filter is hidden (`$scope.FlgEmail = false`).
  - List table does not include `Email` or `Action` column.

Buttons are also gated by page rights:

- `Add New Order Service` button: `ng-if="FlgAddedAccess"`
- Row actions: guarded by `$rootScope.FlgModifiedAccess`

Those flags are expected to be set by `$rootScope.CheckPageRights($rootScope.state.current.ModuleName, ...)`.

## Data flow and APIs

### Lookup/filters (dropdown data)

The controller preloads data in `$scope.init()`:

- Product/app types: `GET appinfo/GetAllInfoList` (used for **Type** filter and app lookup)
- Order statuses: `GET orderservice/GetOrderServiceStatus`
- Countries: `GET country/GetAllCountry`
- Vehicle types: `GET vehicletype/GetAllActivevehicletype`
- Customers (emails): `GET orderservice/GetAllCustomer?idApp={idApp}`
- Devices: `GET orderservice/GetAllDeviceId?idApp={idApp}&idUser={idUser}`

Type changes (`ChangeType`) reset dependent filters and re-fetch Customer/Device lists.

### List view (server-side DataTable)

DataTable is configured with:

- URL: `GET orderservice/GetAllOrderServiceNew`
- Options: `serverSide: true`, `processing: true`, default sort `aaSorting: [4, 'desc']`
- `createdRow` recompiles row HTML via `$compile(...)` so Angular directives inside cell renderers (buttons, tooltips) work.

Request parameters are built from `modelSearch`:

- `StartDate` / `EndDate` serialized via `toUTCString()` (or empty)
- `Status`, `Type`, `DeviceId`, free-text `search`
- `Country` mapped from selected country id → country name
- For non–Super Admin, `idApp` and `IdUser` are forced to current user/app

`dataSrc` also computes:

- `$scope.TotalOrderTotal` = sum of `OrderTotal` across returned rows
- `$scope.TotalOrder` = `recordsTotal`
- `$scope.lstdata` = the current page of results (used by row actions/modals)

Manual refresh is done by calling `$scope.GetAllOrderService(true)` which reloads the correct table instance:

- Super Admin table: `vm.dtInstance` (`#OrderServicetable`)
- Non–Super Admin table: `vm.dtInstance1` (`#OrderServicetable1`)

### Export

`ExportOrderService()` builds a URL and navigates the browser to:

- `GET orderservice/ExportOrderServiceNew?...`

It passes the current filters plus:

- `TimeZone=$rootScope.CurrentTimeZone`
- `IsAdmin` (true unless not Super Admin)
- `IsSalesAgent` (true if the role string contains `Sales Agent`)

### Add/Renew flow (checkout)

In Add/Renew mode:

1. Select user email:
   - Autocomplete source: `GET user/GetUserByEmail?email={query}&appId={idApp}`
   - On selection (`selectedItemChange`), the controller loads pricing + expiring vehicles.
2. Load renewal pricing and vehicles:
   - `GET billing/GetPriceByApp?idUser={idUser}&idApp={idApp}`
   - `GET billing/GetAllVehicleExpirebyUser?idUser={idUser}`
   - Vehicles are decorated with calculated fields (`RenewPrice`, `ExpireDate`, `Expiring`, `UOM`, `NextExpireDate`) and a `Checked` flag.
3. Select vehicles:
   - `CheckRenewDevice()` builds `$scope.FinalRenewList` and recomputes `$scope.OrderTotal`.
4. Checkout (`CheckOut()`):
   - `POST billing/SaveOrderServiceNew` with `{ idUser, idApp, lstProduct, OrderTotal }`
   - On success, refreshes the vehicle expiry list for the selected user.

### Status and order updates

The module includes several administrative operations:

- Renew an order service: `GET orderservice/RenewOrderService?id={id}` (confirmation dialog)
- Mark status as paid: `GET billing/MakeStatusPaid?id={id}&status={status}&Remark={remark}`
  - Uses an Angular Material prompt to force remarks before calling the API.
- Update “Created Date” from the inline form:
  - `GET orderservice/UpdateOrderServiceDates?id={id}&CreatedOnUtc={date}`

## Row rendering and actions

Column renderers in `OrderService.controller.js`:

- `NumberHtml`: row index
- `EmailHtml`: `full.tbluserinformation.email`
- `TypeHtml`: `full.tblappinfo.AppName`
- `DateFormateHtml`: UTC → local formatted via `moment.utc(...).toDate()`
- `StatusHtml`: colored status text based on `full.tblorderservicestatus.OrderStatus`
- `actionsHtml` (Super Admin only): builds action buttons based on status + page rights:
  - `Pending` → **Make Status Paid** (prompt for remark)
  - `Paid` with `Terms` → **Remark** dialog
  - Receipt actions:
    - If `ImageUrl` present → **View Receipt**
    - If `ImageUrl` missing → **Upload Receipt**

## Dialogs (popups)

These dialogs are part of the same Angular module (`app.orderservice`) and are opened from the list view:

### Payment link modal

- Template: `src/app/main/OrderService/dialogs/OpenPaymentModal/OpenPaymentModal.html`
- Controller: `OpenPaymentModalController`
- Action: `GET billing/SendPaymentLink` with order/user/app details

### Remark modal

- Template: `src/app/main/OrderService/dialogs/OpenRemark/OpenRemark.html`
- Controller: `OpenRemarkController`
- Action: `GET orderservice/UpdateRemarkById?id={id}&Remark={remark}`
- Only Super Admin can edit and save remarks.

### Update device modal

- Template: `src/app/main/OrderService/dialogs/UpdateDeviceModal/UpdateDeviceModal.html`
- Controller: `UpdateDeviceModalController`
- Action: `GET orderservice/UpdateDevice?id={id}&DeviceId={deviceId}&OrderTotal={charges}`

### View receipt (OrderPaymentReceipt)

- Template: `src/app/main/OrderService/dialogs/OrderPaymentReceipt/OrderPaymentReceipt.html`
- Controller: `OrderPaymentReceiptController`
- Image path built as: `$rootScope.RoutePath + 'MediaUploads/PaymentReceipt/' + image`
- Uses a `<canvas>` to implement zoom/pan over the receipt image.
- Delete action: `GET billing/DeleteOrderReceipt?id={id}` then refresh list via `OrderVM.GetAllOrderServiceFromModal()`.

### Upload receipt

- Template: `src/app/main/OrderService/dialogs/UploadOrderPaymentReceipt/UploadOrderPaymentReceipt.html`
- Controller: `UploadOrderPaymentReceiptController`
- File input: `lf-ng-md-file-input` (`image/*`, max `10MB`)
- Upload action: `POST billing/uploadImage` as `FormData` (files appended under the `idOrder` key)
- On success, clears selected files and refreshes list via `OrderVM.GetAllOrderServiceFromModal()`.

## Notes / gotchas

- There is a likely typo in `CheckOut()` where it uses `$rootScope.appId`; elsewhere the module uses `$rootScope.idApp`.
- Several features are present but commented out (e.g., some action buttons for update date / edit device / void).
- Navigation and translation registration are present in `OrderService.module.js` but currently commented out.

