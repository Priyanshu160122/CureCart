import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { AddbillComponent } from './consultation/addbill.component';

@Component({
  selector: 'app-dashboard',
  templateUrl: './bill.component.html',
  styleUrls: ['./bill.component.scss']
})
export class BillComponent implements OnInit {
  customers: any[] = [];
  searchTerm: string = '';

  constructor(private http: HttpClient, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.fetchCustomers();
  }

  fetchCustomers(): void {
    this.http.get<any[]>('http://localhost:8080/bill/getAllCustomers').subscribe(data => {
      console.log('Fetched customers:', data);
      this.customers = data.map(c => {
        const billDate = new Date(c.billTime);
        return {
          customerName: c.customerName,
          phoneNumber: c.phoneNumber,
          bills: [
            {
              id: c.customerId,
              date: billDate.toLocaleDateString('en-GB'),
              time: billDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }),
              total: c.billAmount,
              discount: c.discount || 0,
              gst: 0,
              items: JSON.parse(c.items || '[]')
            }
          ]
        };
      });
    });
  }

  getFilteredCustomers(): any[] {
    const term = this.searchTerm.toLowerCase();
    return this.customers.filter(c =>
      c.customerName.toLowerCase().includes(term) ||
      c.phoneNumber.includes(term)
    );
  }

  openCreateBill(): void {
    this.dialog.open(AddbillComponent, {
      width: '900px',
      height: '90vh',
      disableClose: true
    });
  }
}
