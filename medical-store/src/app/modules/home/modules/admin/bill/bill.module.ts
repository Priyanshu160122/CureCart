import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BillRoutingModule } from './bill-routing.module';
import { BillComponent } from './bill/bill.component';
import { AddbillComponent } from './bill/consultation/addbill.component';

// Angular Material modules
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

// 3rd-party
import { NgxUiLoaderModule } from 'ngx-ui-loader';
import { NgApexchartsModule } from 'ng-apexcharts';

// Forms
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    BillComponent,
    AddbillComponent,
  ],
  imports: [
    CommonModule,
    BillRoutingModule,

    // Angular Material Modules
    MatCardModule,
    MatNativeDateModule,
    MatDatepickerModule,
    MatOptionModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatToolbarModule,
    MatSelectModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatExpansionModule,
    MatButtonModule,
    MatAutocompleteModule,

    // 3rd Party
    NgxUiLoaderModule,
    NgApexchartsModule,

    // Forms
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    BillComponent,        // ✅ Make BillComponent available outside
    AddbillComponent      // ✅ If you also want to open this in dialogs
  ]
})
export class BillModule { }
