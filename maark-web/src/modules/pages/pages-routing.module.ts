import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PagesComponent } from './pages.component';
import { DashboardComponent } from '../../components/dashboard/dashboard.component';
import { HomeComponent } from '../home/home.component';

const routes: Routes = [
  {
    path: '', component: PagesComponent,
    children: [
      {
        path: 'dashboard', component: DashboardComponent
      },
      {
        path: 'home', component: HomeComponent
      },
      { path: 'admin', 
        loadChildren: () => import('../admin/admin.module').then((m) => m.AdminModule), 
      },
      { path: 'users', 
        loadChildren: () => import('../users/users.module').then((m) => m.UsersModule), 
      },
      { path: 'roles', 
        loadChildren: () => import('../roles/roles.module').then((m) => m.RolesModule), 
      },
      { path: 'apps', 
        loadChildren: () => import('../app-info/app-info.module').then((m) => m.AppInfoModule), 
      },
      { path: 'devices', 
        loadChildren: () => import('../devices/devices.module').then((m) => m.DevicesModule), 
      },
      { path: 'vehicles', 
        loadChildren: () => import('../vehicles/vehicles.module').then((m) => m.VehiclesModule), 
      },
      { path: 'customers', 
        loadChildren: () => import('../customers/customers.module').then((m) => m.CustomersModule), 
      },
      { path: 'distributors', 
        loadChildren: () => import('../distributors/distributors.module').then((m) => m.DistributorsModule), 
      },
      { path: 'sim-details', 
        loadChildren: () => import('../sim-details/sim-details.module').then((m) => m.SimDetailsModule), 
      },
      { path: 'alarms', 
        loadChildren: () => import('../alarms/alarms.module').then((m) => m.AlarmsModule), 
      },
      { path: 'licences', 
        loadChildren: () => import('../licences/licences.module').then((m) => m.LicencesModule), 
      },
      { path: 'gps', 
        loadChildren: () => import('../gpsData/gpsData.module').then((m) => m.GpsDataModule), 
      },
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class PagesRoutingModule { }
