# Order Service Module (maark-web)

This document describes the current Order Service listing flow in `maark-web` and how it builds requests to `web-api`.

## Code map

- UI module: `maark-web/src/modules/order-service`
- List screen: `maark-web/src/modules/order-service/list-order-service/list-order-service.component.ts`
- Search/filter UI: `maark-web/src/modules/order-service/search-order-service/search-order-service.component.ts`
- Filter model: `maark-web/src/models/search/search-order-service.model.ts`
- API client: `libs/shared-services/src/lib/order-service-api.service.ts`

## Routes

Lazy-loaded under pages routing:

- `pages/orderservice/...` → lazy loads `OrderServiceModule` via `maark-web/src/modules/pages/pages-routing.module.ts`

Module routes:

- `pages/orderservice/list` → `ListOrderServiceComponent` via `maark-web/src/modules/order-service/order-service-routing.module.ts`

Side-nav entry point:

- `goToOrderServiceList()` navigates to `pages/orderservice/list` in `maark-web/src/shared/side-nav/side-nav.component.ts`

## Permissions

`ListOrderServiceComponent` checks:

- `ORDER.LISTING` (page visibility)
- `ORDER.CREATE`, `ORDER.UPDATE`, `ORDER.DELETE` (action flags; UI-dependent)

## Flow: List order services

1. User opens `pages/orderservice/list`.
2. `ListOrderServiceComponent.loadData()` builds a `QueryRequestDto`:
   - `filtersJson`: created from the current filter model
   - `paginationJson`: `{ "page": <pageNo>, "limit": <pageSize> }`
   - `sortJson`: default `createdOnUtc ASC` (can be changed in the component)
3. `OrderServiceApiService.getAll()` calls:
   - `GET /api/orders/getAll?filters=...&pagination=...&sort=...`
4. Response is applied to the table and `orderTotalSum` is computed from the returned rows.

## Filters → API `filtersJson`

`ListOrderServiceComponent.generateQueryOptions()` builds `filtersJson` with these fields:

- Date range (UTC day logic happens server-side):
  - `{"field":"createdOnUtc","operator":"gte","value":"YYYY-MM-DD","combine":"and"}`
  - `{"field":"createdOnUtc","operator":"lt","value":"YYYY-MM-DD(next day)","combine":"and"}`
- Status:
  - `{"field":"status.orderStatus","operator":"in","value":"Paid,Pending","combine":"and|or"}`
- Country:
  - `{"field":"user.country","operator":"in","value":"India,United States","combine":"and|or"}`

Important:

- The country `<mat-select>` stores country **ids** in `filter.country`, but `SearchOrderServiceComponent` also maintains `filter.countryNames` (comma-separated country names).
- `ListOrderServiceComponent` prefers `filter.countryNames` when building the `user.country` filter because the DB field is `tbluserinformation.country` (string).

## Status and country lookups (filter UI)

`SearchOrderServiceComponent` preloads:

- Statuses via `OrderServiceApiService.getOrderServiceStatuses()` → `GET /api/orders/statuses`
- Countries via `CountryApiService.getAll()` → `GET /api/countries/getAll`

## Response shape expected by the list

`ListOrderServiceComponent` expects each row to include (non-exhaustive):

- `id`, `purchaseOrderNumber`, `createdDate`, `orderNotes`, `orderTotal`
- `status: { id, name }`
- `app: { id, name }`
- `customer: { id, email, username, country, profileName }`
