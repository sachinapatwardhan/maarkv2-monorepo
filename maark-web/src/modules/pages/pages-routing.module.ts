import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PagesComponent } from './pages.component';
import { DashboardComponent } from '../../components/dashboard/dashboard.component';
import { HomeComponent } from '../home/home.component';
import { AuthGuard } from '../../guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'home',
        component: HomeComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'admin',
        loadChildren: () =>
          import('../admin/admin.module').then((m) => m.AdminModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'users',
        loadChildren: () =>
          import('../users/users.module').then((m) => m.UsersModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'roles',
        loadChildren: () =>
          import('../roles/roles.module').then((m) => m.RolesModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'permissions',
        loadChildren: () =>
          import('../permissions/permissions.module').then(
            (m) => m.PermissionsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'apps',
        loadChildren: () =>
          import('../app-info/app-info.module').then((m) => m.AppInfoModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'devices',
        loadChildren: () =>
          import('../devices/devices.module').then((m) => m.DevicesModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'vehicles',
        loadChildren: () =>
          import('../vehicles/vehicles.module').then((m) => m.VehiclesModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('../customers/customers.module').then(
            (m) => m.CustomersModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'distributors',
        loadChildren: () =>
          import('../distributors/distributors.module').then(
            (m) => m.DistributorsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'sim-details',
        loadChildren: () =>
          import('../sim-details/sim-details.module').then(
            (m) => m.SimDetailsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'alarms',
        loadChildren: () =>
          import('../alarms/alarms.module').then((m) => m.AlarmsModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'licences',
        loadChildren: () =>
          import('../licences/licences.module').then((m) => m.LicencesModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'assignments',
        loadChildren: () =>
          import('../assignment-operations/assignment-operations.module').then(
            (m) => m.AssignmentOperationsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'gps',
        loadChildren: () =>
          import('../gpsData/gpsData.module').then((m) => m.GpsDataModule),
        canActivate: [AuthGuard],
      },
      {
        path: 'assign-device',
        loadChildren: () =>
          import('../assign-devices/assign-device.module').then(
            (m) => m.AssignDeviceModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'telco',
        loadChildren: () =>
          import('../telCompanies/telcompany.module').then(
            (m) => m.TelCompanyModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'mail-template',
        loadChildren: () =>
          import('../email-templates/email-templates.module').then(
            (m) => m.EmailTemplatesModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'sim-operations',
        loadChildren: () =>
          import('../sim-operations/sim-operations.module').then(
            (m) => m.SimOperationsModule
          ),
        canActivate: [AuthGuard],
      },
      {
        path: 'orderservice',
        loadChildren: () =>
          import('../order-service/order-service.module').then(
            (m) => m.OrderServiceModule
          ),
        canActivate: [AuthGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
