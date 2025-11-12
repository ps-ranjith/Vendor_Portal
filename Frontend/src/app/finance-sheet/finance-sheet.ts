import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar';
import { VendorProfileComponent } from '../user-profile/user-profile';

@Component({
  selector: 'app-finance-sheet',
  standalone: true,
  imports: [CommonModule, RouterModule, NavbarComponent, VendorProfileComponent],
  templateUrl: './finance-sheet.html',
  styleUrls: ['./finance-sheet.css']
})
export class FinanceSheetComponent {
  isDarkTheme: boolean = false;
  showUserProfile: boolean = false;

  constructor(private router: Router) {
    this.checkTheme();
  }

  navigateTo(path: string): void {
    this.router.navigate([`/dashboard/finance-sheet/${path}`]);
  }

  isBaseRoute(): boolean {
    // Show cards if the current URL ends with '/finance-sheet'
    return this.router.url.endsWith('/finance-sheet');
  }

  onToggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    if (this.isDarkTheme) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }

  onProfileClick(): void {
    this.showUserProfile = true;
  }

  onProfileClose(): void {
    this.showUserProfile = false;
  }

  private checkTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    this.isDarkTheme = savedTheme === 'dark';
    if (this.isDarkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  // Specific navigation methods for better UX
  navigateToPaymentAging(): void {
    this.router.navigate(['/dashboard/finance-sheet/payment-aging']);
  }

  navigateToInvoiceData(): void {
    this.router.navigate(['/dashboard/finance-sheet/invoice']);
  }

  navigateToCreditDebitMemo(): void {
    this.router.navigate(['/dashboard/finance-sheet/credit-debit-memo']);
  }

}
