import { NgModule } from '@angular/core';


import { CommonModule } from '@angular/common';

import { medicinesRoutingModule } from './medicines-routing.module';
import { ClintComponent } from './clint/clint.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { AddColumnModule } from 'src/app/_shared/modules/add-column/add-column.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgxUiLoaderModule } from 'ngx-ui-loader';
import { MatSortModule } from '@angular/material/sort';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MAT_DIALOG_DATA,} from '@angular/material/dialog';

import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { addMedicine } from './addMedicine/addMedicine.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';





// import { AddColumnComponent } from './add-column/add-column.component';


@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    ClintComponent,
    addMedicine,
   
   

    
  ],providers:[MatDialogModule],
  imports: [
    AddColumnModule,
    NgxUiLoaderModule,
    MatProgressSpinnerModule,
    CommonModule,
    medicinesRoutingModule,
    MatOptionModule,MatButtonToggleModule,
  
    MatCheckboxModule,
    MatSelectModule,
    MatTableModule,
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatPaginatorModule,
    MatInputModule,
    MatIconModule,
    ReactiveFormsModule,
    MatSortModule,
    MatTooltipModule,
    MatToolbarModule,
    MatMenuModule,
    MatDialogModule
  ]
})
export class medicinesModule { }
