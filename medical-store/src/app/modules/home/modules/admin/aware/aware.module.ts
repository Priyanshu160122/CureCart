import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AwareComponent } from './aware/aware.component';
import { RouterModule, Routes } from '@angular/router';
import { NgxUiLoaderModule } from 'ngx-ui-loader';
import { AwareRoutingModule } from './aware-routing.module';


const routes: Routes = [
  { path: '', component: AwareComponent }
];

@NgModule({
  declarations: [AwareComponent],
  imports: [
    CommonModule,
    AwareRoutingModule,
    RouterModule.forChild(routes),
    NgxUiLoaderModule

  ]
})
export class AwareModule { }

