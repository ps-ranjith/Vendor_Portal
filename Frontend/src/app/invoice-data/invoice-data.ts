import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../services/api-service';
import { AuthService } from '../auth.service';

interface InvoiceItem {
  LIFNR: string;
  BELNR: string;
  BLDAT: string;
  NAME1: string;
  WRBTR: string;
  WAERS: string;
  EBELN: string;
  EBELP: string;
  TXZ01: string;
  MENGE: string;
  MEINS: string;
  NETWR: string;
}

interface InvoiceResponse {
  status: string;
  data: InvoiceItem[];
}

@Component({
  selector: 'app-invoice-data',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './invoice-data.html',
  styleUrls: ['./invoice-data.css']
})
export class InvoiceDataComponent implements OnInit {
  invoiceData: InvoiceItem[] = [];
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
    this.loadInvoiceData();
  }

  loadInvoiceData(): void {
    this.isLoading = true;
    this.error = '';
    this.showData = false;

    this.apiService.getInvoices().subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.status === 'S' && response.data) {
          this.invoiceData = response.data;
          setTimeout(() => {
            this.showData = true;
          }, 100);
        } else {
          this.error = 'No invoice data available';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.authService.clearSession();
          this.router.navigate(['/login']);
        } else {
          this.error = 'Failed to load invoice data. Please try again.';
        }
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    // BLDAT is in YYYY-MM-DD format
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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

  getTotalInvoices(): number {
    return this.invoiceData.length;
  }

  getTotalValue(): string {
    const total = this.invoiceData.reduce((sum, item) => {
      return sum + (parseFloat(item.NETWR) || 0);
    }, 0);
    return this.formatCurrency(total.toString(), 'INR');
  }

  getUniqueVendors(): number {
    const vendors = new Set(this.invoiceData.map(item => item.LIFNR));
    return vendors.size;
  }

  getUniqueMaterials(): number {
    const materials = new Set(this.invoiceData.map(item => item.TXZ01));
    return materials.size;
  }

  formatVendorId(vendorId: string): string {
    return vendorId.replace(/^0+/, '');
  }

  formatMaterialId(materialId: string): string {
    return materialId.replace(/^0+/, '');
  }

  previewInvoice(invoice: InvoiceItem): void {
    this.isLoading = true;
    this.apiService.getInvoicePdf(invoice.LIFNR, invoice.BELNR).subscribe({
      next: (blob: Blob) => {
        this.isLoading = false;
        const blobUrl = window.URL.createObjectURL(blob);
        const newWindow = window.open(blobUrl, '_blank');
        if (newWindow) {
          setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
          }, 1000);
        } else {
          alert('Popup blocked! Please allow popups for this site to preview invoices.');
          window.URL.revokeObjectURL(blobUrl);
        }
      },
      error: (error) => {
        this.isLoading = false;
        alert('Failed to load PDF. Please try again.');
      }
    });
  }

  downloadInvoice(invoice: InvoiceItem): void {
    this.isLoading = true;
    this.apiService.getInvoicePdf(invoice.LIFNR, invoice.BELNR).subscribe({
      next: (blob: Blob) => {
        this.isLoading = false;
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `invoice-${invoice.BELNR}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
        }, 100);
      },
      error: (error) => {
        this.isLoading = false;
        alert('Failed to download PDF. Please try again.');
      }
    });
  }

  refreshData(): void {
    this.loadInvoiceData();
  }
}
