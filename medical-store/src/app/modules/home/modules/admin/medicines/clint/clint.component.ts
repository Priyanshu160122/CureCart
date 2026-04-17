  import { Component, OnInit, ViewChild } from '@angular/core';
  import { MatPaginator, PageEvent } from '@angular/material/paginator';
  import { MatDialog } from '@angular/material/dialog';
  import { HttpClient } from '@angular/common/http';
  import { addMedicine } from '../addMedicine/addMedicine.component';
  import { ActivatedRoute } from '@angular/router';

  @Component({
    selector: 'app-clint',
    templateUrl: './clint.component.html',
    styleUrls: ['./clint.component.scss'],
  })
  export class ClintComponent implements OnInit {
    @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

    displayedColumns: string[] = [
      'medicineName',
      'batchNumber',
      'category',
      'stockCount',
      'price',
      'manufacturingDate',
      'expiryDate',
      'description',
      'status',
      'actions'
    ];

    dataSource: any[] = [];
    originalData: any[] = [];
    showLoader = false;
    totalLength = 0;
    role = 'admin';
    userData: any;
    searchText: string = '';

    constructor(
      private matDialog: MatDialog,
      private http: HttpClient,
      private route: ActivatedRoute
    ) {
      const data: any = localStorage.getItem('userData');
      if (data) {
        this.userData = JSON.parse(data);
        this.role = this.userData?.type;
      }
    }

    ngOnInit(): void {
      this.getMedicineList();
    }

    getMedicineList() {
      this.showLoader = true;
      this.http
        .get('http://localhost:8080/medical/record', {
          params: { id: '1', type: '1' },
          responseType: 'json',
        })
        .subscribe(
          (response: any) => {
            console.log("Backend Response:", response);

            const processed = response.map((item: any) => ({
              medicineName: item.medicineName,
              batchNumber: item.batchNumber,
              category: item.category,
              stockCount: Number(item.stockCount) || 0,
              price: Number(item.price) || 0,
              expiryDate: item.expiryDate,
              manufacturingDate: item.manufacturingDate,
              supplier: item.supplier,
              description: item.description,
              minStock: item.minStock,
              stockid: item.stockid,
              tabletsPerPacket: Number(item.tabletsPerPacket) || 0,
              packetsPerBox: Number(item.packetsPerBox) || 0,
              discount: Number(item.discount) || 0
            }));

            this.originalData = processed;
            this.dataSource = [...processed];
            this.totalLength = processed.length;
            this.showLoader = false;

            this.route.queryParams.subscribe(params => {
              if (params['search']) {
                this.searchText = params['search'];
                this.applySearchFilter(this.searchText);
              } else if (params['filter']) {
                this.applySummaryFilter(params['filter']);
              } else {
                this.resetTable();
              }
            });
          },
          (error) => {
            console.error('Error fetching data:', error);
            this.showLoader = false;
          }
        );
    }

    openForm(medicine?: any) {
      const dialogRef = this.matDialog.open(addMedicine  , {
        data: medicine || null
      });

      dialogRef.afterClosed().subscribe((shouldRefresh) => {
        if (shouldRefresh) {
          this.getMedicineList();
        }
      });
    }

    pageChange(event: PageEvent) {}

    applyFilter(event: Event) {
      const searchValue = (event.target as HTMLInputElement).value.toLowerCase();
      this.searchText = searchValue;

      if (!searchValue) {
        this.resetTable();
        return;
      }

      this.dataSource = this.originalData.filter((item) =>
        item.medicineName?.toLowerCase().includes(searchValue) ||
        item.batchNumber?.toLowerCase().includes(searchValue) ||
        item.category?.toLowerCase().includes(searchValue) ||
        item.supplier?.toLowerCase().includes(searchValue)
      );

      this.totalLength = this.dataSource.length;
    }

    applySearchFilter(searchTerm: string) {
      const lowerSearch = searchTerm.toLowerCase();
      this.dataSource = this.originalData.filter(med =>
        med.medicineName.toLowerCase().includes(lowerSearch)
      );
      this.totalLength = this.dataSource.length;
    }

    resetTable() {
      this.dataSource = [...this.originalData];
      this.totalLength = this.dataSource.length;
    }

    // ✅ check if expiring soon
    isExpiringSoon(expiryDate: string): boolean {
      const today = new Date();
      const expiry = new Date(expiryDate);
      const timeDiff = expiry.getTime() - today.getTime();
      const daysDiff = timeDiff / (1000 * 3600 * 24);
      return daysDiff < 60 && daysDiff >= 0;
    }

    // ✅ check if already expired
    isExpired(expiryDate: string): boolean {
      const today = new Date();
      const expiry = new Date(expiryDate);
      return expiry < today;
    }

    applySummaryFilter(type: string) {
      this.dataSource = [...this.originalData];

      switch (type) {
        case 'critical':
          this.dataSource = this.originalData.filter(med => +med.stockCount === 0);
          break;
        case 'lowStock':
          this.dataSource = this.originalData.filter(
            med => +med.stockCount > 0 && +med.stockCount < 30
          );
          break;
        case 'expiringSoon':
          this.dataSource = this.originalData.filter(med => this.isExpiringSoon(med.expiryDate));
          break;
        case 'expiredItems':
          this.dataSource = this.originalData.filter(
            med => this.isExpired(med.expiryDate)
          );
          break;
        default:
          this.dataSource = [...this.originalData];
      }

      this.totalLength = this.dataSource.length;
    }
  }
