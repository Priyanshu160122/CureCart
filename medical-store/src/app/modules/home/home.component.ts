import { NgxUiLoaderService } from 'ngx-ui-loader';
import { StorageHelper } from 'src/app/helpers/storage';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Utils } from 'src/app/helpers/utilities';
import { MatSidenav } from '@angular/material/sidenav';
import { NavItem } from './modules/side-nav/components/menu-list/menu-list.component';
import { ClintService } from './modules/admin/medicines/Providers/clint.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isExpanded = true;
  showSubmenu: boolean = false;
  isShowing = false;
  showFiller = false;
  vistorMenuAdded = false;
  close = false;
  userData: any;
  role: any;
  showSubSubMenu: boolean = false;
  fixedMenus: NavItem[] = [];
  menus = this.fixedMenus;
  selectedLocation: string = '';
  showLoader = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private loader: NgxUiLoaderService,
    private toastr: ToastrService,
    private clientService: ClintService,
    private snackBar: MatSnackBar
  ) {
    const data: any = localStorage.getItem('userData');
    if (data) {
      this.userData = JSON.parse(data);
      this.role = this.userData?.type;
    }
  }

  ngOnInit(): void {
    this.handleRouteChange();
  }

  handleRouteChange() {
    const url = window.location.href;
    if (url.includes('admin')) {
      this.goToDashboard(false);
    }
  }

  goToDashboard(shouldRedirect = true) {
    const items: NavItem[] = [
      {
        displayName: 'Create Bills',
        route: 'admin/dashboard',
        isSubSubmenu: false,
        iconName: 'receipt_long'
      },
      {
        displayName: 'Medicines',
        route: 'admin/medicines',
        isSubSubmenu: false,
        iconName: 'medical_services'
      },
      {
        displayName: 'Revenue',
        route: 'admin/doctor',
        isSubSubmenu: false,
        iconName: 'show_chart'
      },
      {
        displayName: 'Alert Display',
        route: 'admin/token',
        isSubSubmenu: false,
        iconName: 'warning'
      }
    ];

    this.menus = [...items, ...this.fixedMenus];
    this.menus = this.menus.map(res => {
      res.locationId = this.selectedLocation;
      res.children = res.children && res.children.map(route => {
        route.locationId = this.selectedLocation;
        return route;
      });
      return res;
    });
    if (shouldRedirect) {
      this.router.navigate(['/admin/dashboard']);
    }
  }

  runChron() {
    this.clientService.runChron().subscribe((res: any) => {
      if (res) {
        this.snackBar.open(res.message, 'Close', {
          duration: 3000
        });
      }
    });
  }

  logout() {
    Utils.logout();
    this.router.navigate(['login']);
  }
}
