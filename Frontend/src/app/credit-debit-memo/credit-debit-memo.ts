import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../services/api-service';
import { AuthService } from '../auth.service';

interface CreditDebitMemoItem {
  LIFNR: string;
  BELNR: string;
  BUKRS: string;
  BLDAT: string;
  SHKZG: string;
  WRBTR: string;
  WAERS: string;
  HKONT: string;
  MEMO_TYPE: string;
}

interface CreditDebitMemoResponse {
  status: string;
  data: CreditDebitMemoItem[];
}

@Component({
  selector: 'app-credit-debit-memo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './credit-debit-memo.html',
  styleUrls: ['./credit-debit-memo.css']
})
export class CreditDebitMemoComponent implements OnInit {
  creditDebitMemoData: CreditDebitMemoItem[] = [];
  isLoading: boolean = false;
  error: string = '';
  showData: boolean = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadCreditDebitMemoData();
  }

  loadCreditDebitMemoData(): void {
    this.isLoading = true;
    this.error = '';
    this.showData = false;

    this.apiService.getCreditDebitMemos().subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.status === 'S' && response.data) {
          this.creditDebitMemoData = response.data;
          setTimeout(() => {
            this.showData = true;
          }, 100);
        } else {
          this.error = 'No credit/debit memo data available';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.authService.clearSession();
          this.router.navigate(['/login']);
        } else {
          this.error = 'Failed to load credit/debit memo data. Please try again.';
        }
      }
    });
  }

  formatCurrency(amount: string, currency: string): string {
    if (!amount) return 'N/A';
    const numAmount = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'INR',
      minimumFractionDigits: 2
    }).format(numAmount);
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getTotalMemos(): number {
    return this.creditDebitMemoData.length;
  }

  getTotalAmount(): string {
    const total = this.creditDebitMemoData.reduce((sum, item) => {
      return sum + (parseFloat(item.WRBTR) || 0);
    }, 0);
    return this.formatCurrency(total.toString(), 'INR');
  }

  getAverageAmount(): string {
    if (this.creditDebitMemoData.length === 0) return this.formatCurrency('0', 'INR');
    const total = this.creditDebitMemoData.reduce((sum, item) => {
      return sum + (parseFloat(item.WRBTR) || 0);
    }, 0);
    const average = total / this.creditDebitMemoData.length;
    return this.formatCurrency(average.toString(), 'INR');
  }

  getCreditMemos(): CreditDebitMemoItem[] {
    return this.creditDebitMemoData.filter(item => 
      item.MEMO_TYPE === 'CREDIT'
    );
  }

  getDebitMemos(): CreditDebitMemoItem[] {
    return this.creditDebitMemoData.filter(item => 
      item.MEMO_TYPE === 'DEBIT'
    );
  }

  getCreditAmount(): string {
    const creditMemos = this.getCreditMemos();
    const total = creditMemos.reduce((sum, item) => {
      return sum + (parseFloat(item.WRBTR) || 0);
    }, 0);
    return this.formatCurrency(total.toString(), 'INR');
  }

  getDebitAmount(): string {
    const debitMemos = this.getDebitMemos();
    const total = debitMemos.reduce((sum, item) => {
      return sum + (parseFloat(item.WRBTR) || 0);
    }, 0);
    return this.formatCurrency(total.toString(), 'INR');
  }

  getMemoTypeText(memoType: string): string {
    return memoType === 'CREDIT' ? 'Credit Memo' : 'Debit Memo';
  }

  getMemoTypeClass(memoType: string): string {
    return memoType === 'CREDIT' ? 'credit-memo' : 'debit-memo';
  }

  getMemoTypeIcon(memoType: string): string {
    return memoType === 'CREDIT' ? 'fas fa-chart-line' : 'fas fa-chart-line-down';
  }

  getMemoTypeColor(memoType: string): string {
    return memoType === 'CREDIT' ? 'success' : 'danger';
  }

  refreshData(): void {
    this.loadCreditDebitMemoData();
  }
}
