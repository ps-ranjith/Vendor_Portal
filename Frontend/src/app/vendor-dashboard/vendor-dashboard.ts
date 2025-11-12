import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './vendor-dashboard.html',
  styleUrls: ['./vendor-dashboard.css']
})
export class VendorDashboardComponent {
  
  constructor(private router: Router) {}

  navigateTo(path: string): void {
    this.router.navigate([`/dashboard/vendor-dashboard/${path}`]);
  }

  navigateToFinanceSheet(): void {
    this.router.navigate(['/dashboard/finance-sheet']);
  }

  isBaseRoute(): boolean {
    // Checks if the current URL is exactly /dashboard/vendor-dashboard
    return this.router.url === '/dashboard/vendor-dashboard';
  }
}
