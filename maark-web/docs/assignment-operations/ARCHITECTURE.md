# Assignment Operations Architecture

## Feature Entry
- Route: `/pages/assignments`
- Shell component: `AssignmentOperationsComponent`
- Pattern: router-driven tabs inside one feature shell

## Module Layout
- `AssignmentOperationsModule`
- `AssignmentOperationsRoutingModule`
- `AssignmentOperationsMaterialModule`

## Child Tabs
- `AssignmentsOverviewComponent`
- `AgentDevicesTabComponent`
- `AgentNetworkTabComponent`
- `RetailerActivationTabComponent`
- `DistributorTabComponent`
- `LicencesTabComponent`

## Shared Design Decisions
- keep one shell for all assignment workflows
- use shared app context and global search in shell
- use child routes for bookmarkable tabs
- use drawer-based editing later instead of page-to-page editing
- keep data fetching separated by tab to avoid one overloaded component
