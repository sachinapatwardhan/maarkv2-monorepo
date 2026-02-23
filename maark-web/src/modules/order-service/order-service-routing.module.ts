import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OrderServiceComponent } from './order-service.component';
import { ListOrderServiceComponent } from './list-order-service/list-order-service.component';

const routes: Routes = [
  {
    path: '',
    component: OrderServiceComponent,
    children: [{ path: 'list', component: ListOrderServiceComponent }],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OrderServiceRoutingModule {}
