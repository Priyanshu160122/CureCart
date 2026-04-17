import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-stock-alerts',
  templateUrl: './aware.component.html',
  styleUrls: ['./aware.component.scss']
})
export class AwareComponent implements OnInit {
  today = new Date();
  criticalAlerts: any[] = [];
  lowStock: any[] = [];
  expiringSoon: any[] = [];
  expiredItems: any[] = [];

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http.get<any[]>('http://localhost:8080/medical/stockAlerts').subscribe(data => {
      console.log('Backend Data:', data);

      const now = new Date();
      const sixtyDaysFromNow = new Date();
      sixtyDaysFromNow.setDate(now.getDate() + 60);

      data.forEach(med => {
        const quantity = +med.stockCount;
        const expiryDate = new Date(med.expiryDate);

        // Critical Stock
        if (quantity === 0) {
          this.criticalAlerts.push(med);
        }

        // Low Stock
        else if (quantity > 0 && quantity < 30) {
          this.lowStock.push(med);
        }

        // Expired Items
        if (expiryDate < now) {
          this.expiredItems.push(med);
        }

        // Expiring Soon
        else if (expiryDate >= now && expiryDate <= sixtyDaysFromNow) {
          this.expiringSoon.push(med);
        }
      });
    });
  }

  // 🔥 Existing summary navigation (category-based)
  goToMedicine(type: string) {
    this.router.navigate(['/admin/medicine'], { queryParams: { filter: type } });
  }

  // 🔥 New navigation (medicine-specific)
  goToMedicineByName(medicineName: string) {
    this.router.navigate(['/admin/medicine'], { queryParams: { search: medicineName } });
  }
}