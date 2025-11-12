import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface RFQItem {
  LIFNR: string;
  EBELN: string;
  EKOTX: string;
  BEDAT: string;
  EBELP: string;
  MATNR: string;
  MAKTX: string;
  MEINS: string;
  LFDAT: string;
  WAERS: string;
}

interface PaymentAgingItem {
  LIFNR: string;
  BELNR: string;
  BUKRS: string;
  GJAHR: string;
  ZFBDT: string;
  DMBTR: string;
  WAERS: string;
  SHKZG: string;
  AGING: string;
  AGING_BUCKET: string;
  BUTXT: string;
}

@Component({
  selector: 'app-request-quotation',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './request-quotation.html',
  styleUrls: ['./request-quotation.css']
})
export class RequestQuotation implements OnInit {
  rfqData: RFQItem[] = [];
  paymentAgingData: PaymentAgingItem[] = [];
  isLoading: boolean = false;
  error: string = '';
  showData: boolean = false;
  paymentAgingError: string = '';
  showPaymentAging: boolean = false;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.refreshData();
    this.fetchPaymentAgingData();
  }

  refreshData(): void {
    this.isLoading = true;
    this.error = '';
    this.showData = false;
    this.http.get<any>('http://localhost:3000/vendorRfq', { withCredentials: true }).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.status === 'S' && response.data) {
          this.rfqData = response.data;
          setTimeout(() => {
            this.showData = true;
          }, 100);
        } else {
          this.error = response.message || 'No RFQ data available';
        }
      },
      error: (error) => {
        if (error.status === 401) {
          window.location.href = '/login';
          return;
        }
        this.error = error.message || 'Failed to load RFQ data. Please try again.';
      }
    });
  }

  fetchPaymentAgingData(): void {
    this.showPaymentAging = false;
    this.paymentAgingError = '';
    this.http.get<any>('http://localhost:3000/vendorPaymentAging', { withCredentials: true }).subscribe({
      next: (response) => {
        if (response.status === 'S' && response.data) {
          this.paymentAgingData = response.data;
          setTimeout(() => {
            this.showPaymentAging = true;
          }, 100);
        } else {
          this.paymentAgingError = response.message || 'No payment aging data available';
        }
      },
      error: (error) => {
        this.paymentAgingError = error.error?.message || error.message || 'Failed to load payment aging data.';
      }
    });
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

  formatPaymentAgingDate(dateString: string): string {
    if (!dateString) return 'N/A';
    if (dateString.length === 8) {
      const year = dateString.substring(0, 4);
      const month = dateString.substring(4, 6);
      const day = dateString.substring(6, 8);
      return `${day}-${month}-${year}`;
    }
    return dateString;
  }

  formatPaymentAgingCurrency(amount: string, currency: string): string {
    if (!amount) return 'N/A';
    const numAmount = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'INR',
      minimumFractionDigits: 2
    }).format(numAmount);
  }

  getTotalRFQs(): number {
    return this.rfqData.length;
  }

  getUniquePurchaseOrgs(): number {
    const orgs = new Set(this.rfqData.map(item => item.EKOTX));
    return orgs.size;
  }

  getUniqueMaterials(): string[] {
    const materials = new Set(this.rfqData.map(item => item.MAKTX));
    return Array.from(materials);
  }

  getMaterialCount(material: string): number {
    return this.rfqData.filter(item => item.MAKTX === material).length;
  }

  getMaterialTotal(material: string): string {
    const total = this.rfqData
      .filter(item => item.MAKTX === material)
      .length;
    return `${total} RFQs`;
  }

  getTotalItems(): number {
    return this.rfqData.length;
  }

  getActiveRFQs(): number {
    // For demo, all are active
    return this.rfqData.length;
  }
}
