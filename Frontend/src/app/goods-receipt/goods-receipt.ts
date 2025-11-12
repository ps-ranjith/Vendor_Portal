import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../services/api-service';
import { AuthService } from '../auth.service';

interface GoodsReceiptItem {
  LIFNR: string;
  MBLNR: string;
  BUDAT: string;
  EBELN: string;
  EBELP: string;
  MATNR: string;
  MAKTX: string;
  MENGE: string;
  MEINS: string;
  WAERS: string;
}

interface GoodsReceiptResponse {
  status: string;
  message: string;
  data: GoodsReceiptItem[];
}

@Component({
  selector: 'app-goods-receipt',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './goods-receipt.html',
  styleUrls: ['./goods-receipt.css']
})
export class GoodsReceiptComponent implements OnInit {
  goodsReceiptData: GoodsReceiptItem[] = [];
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
    this.loadGoodsReceiptData();
  }

  loadGoodsReceiptData(): void {
    this.isLoading = true;
    this.error = '';
    this.showData = false;

    this.apiService.getGoodsReceipt().subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.status === 'S' && response.data) {
          this.goodsReceiptData = response.data;
          setTimeout(() => {
            this.showData = true;
          }, 100);
        } else {
          this.error = 'No goods receipt data available';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.authService.clearSession();
          this.router.navigate(['/login']);
        } else {
          this.error = 'Failed to load goods receipt data. Please try again.';
        }
      }
    });
  }

  formatCurrency(amount: string, currency: string): string {
    if (!amount) return 'N/A';
    const numAmount = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'EUR',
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

  getTotalReceipts(): number {
    return this.goodsReceiptData.length;
  }

  getTotalQuantity(): string {
    const total = this.goodsReceiptData.reduce((sum, item) => {
      return sum + (parseFloat(item.MENGE) || 0);
    }, 0);
    return total.toFixed(2) + ' ' + (this.goodsReceiptData[0]?.MEINS || 'KG');
  }

  getTotalAmount(): string {
    const total = this.goodsReceiptData.reduce((sum, item) => {
      return sum + (parseFloat(item.MENGE) || 0);
    }, 0);
    return this.formatCurrency(total.toString(), 'EUR');
  }

  getAverageQuantity(): string {
    if (this.goodsReceiptData.length === 0) return '0.00 KG';
    const total = this.goodsReceiptData.reduce((sum, item) => {
      return sum + (parseFloat(item.MENGE) || 0);
    }, 0);
    const average = total / this.goodsReceiptData.length;
    return average.toFixed(2) + ' ' + (this.goodsReceiptData[0]?.MEINS || 'KG');
  }

  getReceiptsByMaterial(material: string): GoodsReceiptItem[] {
    return this.goodsReceiptData.filter(item => item.MAKTX === material);
  }

  getUniqueMaterials(): string[] {
    const materials = new Set(this.goodsReceiptData.map(item => item.MAKTX));
    return Array.from(materials);
  }

  getMaterialCount(material: string): number {
    return this.goodsReceiptData.filter(item => item.MAKTX === material).length;
  }

  getMaterialTotal(material: string): string {
    const total = this.goodsReceiptData
      .filter(item => item.MAKTX === material)
      .reduce((sum, item) => sum + (parseFloat(item.MENGE) || 0), 0);
    return total.toFixed(2) + ' ' + (this.goodsReceiptData[0]?.MEINS || 'KG');
  }

  refreshData(): void {
    this.loadGoodsReceiptData();
  }
}
