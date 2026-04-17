import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';


const routes: Routes = [
  { path: 'dashboard', loadChildren: () => import('../admin/bill/bill.module').then(m => m.BillModule) },
  { path: 'client', loadChildren: () => import('../admin/medicines/medicines.module').then(m => m.medicinesModule) },

  { path: 'doctor', loadChildren: () => import('../admin/revenue/revenue.module').then(m => m.RevenueModule) },
  { path: 'token', loadChildren: () => import('./aware/aware.module').then(m => m.AwareModule) },

  { path: '**', redirectTo: '', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { 
  
}
