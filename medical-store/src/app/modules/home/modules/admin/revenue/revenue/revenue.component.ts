import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface RevenueDay {
  [date: string]: {
    totalRevenue: number;
    medicines: { key: string; price: number; quantity: number }[];
  };
}

@Component({
  selector: 'app-doctors-list',
  templateUrl: './revenue.component.html',
  styleUrls: ['./revenue.component.scss'],
})
export class RevenueComponent implements OnInit, AfterViewInit {
  startDate: Date | null = null;
  endDate: Date | null = null;

  totalRevenue = 0;
  todaysRevenue = 0;
  totalSales = 0;
  averageSale = 0;

  selectedMetric: 'revenue' | 'quantity' = 'revenue';

  private dailyChart: Chart<'line', number[], string> | null = null;
  private medicineChart: Chart<'bar', number[], string> | null = null;
  private pieChart: Chart<any, any, any> | null = null;

  private lastData: RevenueDay[] = [];

  @ViewChild('dailyChart') dailyChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('medicineChart') medicineChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const today = new Date();
    this.endDate = today;
    this.startDate = new Date();
    this.startDate.setDate(today.getDate() - 7);
    this.fetchRevenue();
  }

  ngAfterViewInit(): void {
    this.renderCharts();
  }

  onStartDateChange(event: any) {
    this.startDate = event.value;
    if (this.startDate && this.endDate) this.fetchRevenue();
  }

  onEndDateChange(event: any) {
    this.endDate = event.value;
    if (this.startDate && this.endDate) this.fetchRevenue();
  }

  // ✅ Format date in local timezone (yyyy-MM-ddTHH:mm:ss)
  private formatDate(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  fetchRevenue() {
    if (!this.startDate || !this.endDate) return;

    const start = this.formatDate(this.startDate);
    const end = this.formatDate(this.endDate);

    this.http
      .get<RevenueDay[]>(`http://localhost:8080/bill/revenue?startDate=${start}&endDate=${end}`)
      .subscribe({
        next: (data) => {
          console.log("✅ backend data:", data);
          this.lastData = data;
          this.processData(data);
          this.renderCharts();
        },
        error: (err) => console.error('❌ Error fetching revenue:', err),
      });
  }

  processData(data: RevenueDay[]) {
    this.totalRevenue = 0;
    this.totalSales = 0;
    this.todaysRevenue = 0;

    const todayStr = new Date().toLocaleDateString();  

    data.forEach((dayObj) => {
      const dateKey = Object.keys(dayObj)[0];
      const dayData = dayObj[dateKey];

      this.totalRevenue += dayData.totalRevenue;
      this.totalSales += dayData.medicines.length;

      const dateFormatted = new Date(dateKey).toLocaleDateString();
      if (dateFormatted === todayStr) this.todaysRevenue = dayData.totalRevenue;
    });

    this.averageSale = this.totalSales ? this.totalRevenue / this.totalSales : 0;
  }

  renderCharts() {
    if (!this.lastData.length || !this.dailyChartRef || !this.medicineChartRef || !this.pieChartRef) return;

    const labels: string[] = [];
    const dailyValues: number[] = [];
    const medicineMap: { [key: string]: { revenue: number; quantity: number } } = {};

    this.lastData.forEach((dayObj) => {
      const dateKey = Object.keys(dayObj)[0];
      const dayData = dayObj[dateKey];

      labels.push(dateKey);

      if (this.selectedMetric === 'revenue') {
        dailyValues.push(dayData.totalRevenue);
      } else {
        const totalQty = dayData.medicines.reduce((sum, m) => sum + m.quantity, 0);
        dailyValues.push(totalQty);
      }

      dayData.medicines.forEach((med) => {
        if (!medicineMap[med.key]) medicineMap[med.key] = { revenue: 0, quantity: 0 };
        medicineMap[med.key].revenue += med.price;
        medicineMap[med.key].quantity += med.quantity;
      });
    });

    const medicineLabels = Object.keys(medicineMap);
    const medicineValues = medicineLabels.map((key) =>
      this.selectedMetric === 'revenue' ? medicineMap[key].revenue : medicineMap[key].quantity
    );

    if (this.dailyChart) this.dailyChart.destroy();
    if (this.medicineChart) this.medicineChart.destroy();
    if (this.pieChart) this.pieChart.destroy();

    this.dailyChart = new Chart(this.dailyChartRef.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: this.selectedMetric === 'revenue' ? 'Daily Revenue (₹)' : 'Daily Quantity',
            data: dailyValues,
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.2,
            pointBackgroundColor: 'rgb(75, 192, 192)',
            pointRadius: 5,
          },
        ],
      },
    });

    this.medicineChart = new Chart(this.medicineChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: medicineLabels,
        datasets: [
          {
            label: this.selectedMetric === 'revenue' ? 'Revenue by Medicine (₹)' : 'Quantity by Medicine',
            data: medicineValues,
            backgroundColor: 'rgba(153, 102, 255, 0.6)',
          },
        ],
      },
    });

    this.pieChart = new Chart(this.pieChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: medicineLabels,
        datasets: [
          {
            label: this.selectedMetric === 'revenue' ? 'Revenue Contribution' : 'Quantity Contribution',
            data: medicineValues,
            backgroundColor: [
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(153, 102, 255, 0.6)',
              'rgba(255, 159, 64, 0.6)',
            ],
          },
        ],
      },
    } as any);
  }
}
