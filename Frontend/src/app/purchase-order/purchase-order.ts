import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api-service';
import { AuthService } from '../auth.service';

interface PurchaseOrderItem {
  LIFNR: string;
  EBELN: string;
  WAERS: string;
  EKOTX: string;
  EBELP: string;
  MATNR: string;
  TXZ01: string;
  MENGE: string;
  MEINS: string;
  WERKS: string;
  LFDAT: string;
  EKGRP: string;
}

interface PurchaseOrderResponse {
  status: string;
  message: string;
  data: PurchaseOrderItem[];
}

@Component({
  selector: 'app-purchase-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './purchase-order.html',
  styleUrls: ['./purchase-order.css']
})
export class PurchaseOrderComponent implements OnInit {
  purchaseOrders: PurchaseOrderItem[] = [];
  isLoading: boolean = false;
  error: string = '';
  showData: boolean = false;
  
  // Filter and search properties
  searchTerm: string = '';
  selectedStatus: string = 'all';
  sortBy: string = 'EBELN';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;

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
    this.refreshData();
  }

  refreshData(): void {
    this.isLoading = true;
    this.error = '';
    this.showData = false;
    this.apiService.getPurchaseOrders().subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.status === 'S' && response.data) {
          this.purchaseOrders = response.data;
          setTimeout(() => {
            this.showData = true;
          }, 100);
        } else {
          this.error = response.message || 'No purchase order data available';
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.authService.clearSession();
          this.router.navigate(['/login']);
        } else {
          this.error = 'Failed to load purchase orders. Please try again.';
        }
      }
    });
  }

  // Filter and search methods
  applyFilters(): void {
    let filtered = [...this.purchaseOrders];

    // Search filter
    if (this.searchTerm) {
      filtered = filtered.filter(order => 
        order.EBELN.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.TXZ01.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        order.MATNR.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[this.sortBy as keyof PurchaseOrderItem];
      let bValue = b[this.sortBy as keyof PurchaseOrderItem];
      
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      
      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.purchaseOrders = filtered; // Update purchaseOrders with filtered results
    this.currentPage = 1;
    this.totalPages = Math.ceil(this.purchaseOrders.length / this.itemsPerPage);
  }

  // Pagination methods
  getPaginatedOrders(): PurchaseOrderItem[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.purchaseOrders.slice(startIndex, endIndex);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Utility methods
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

  formatQuantity(quantity: string, unit: string): string {
    if (!quantity) return 'N/A';
    return `${parseFloat(quantity).toFixed(2)} ${unit || ''}`;
  }

  getStatusColor(deliveryDate: string): string {
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'text-danger';
    if (diffDays <= 7) return 'text-warning';
    return 'text-success';
  }

  getStatusBadge(deliveryDate: string): string {
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays <= 7) return 'Due Soon';
    return 'On Track';
  }

  getStatusClass(deliveryDate: string): string {
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'badge badge-danger';
    if (diffDays === 0) return 'badge badge-warning';
    if (diffDays <= 7) return 'badge badge-warning';
    return 'badge badge-success';
  }

  // Search and sort handlers
  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.applyFilters();
  }

  onSortChange(sortBy: string): void {
    if (this.sortBy === sortBy) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = sortBy;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getTotalOrders(): number {
    return this.purchaseOrders.length;
  }

  getTotalAmount(): string {
    const total = this.purchaseOrders.reduce((sum, item) => {
      return sum + (parseFloat(item.MENGE) || 0);
    }, 0);
    return this.formatQuantity(total.toString(), 'KG');
  }

  getUniqueVendors(): number {
    const vendors = new Set(this.purchaseOrders.map(order => order.LIFNR));
    return vendors.size;
  }

  getUniqueMaterials(): string[] {
    const materials = new Set(this.purchaseOrders.map(order => order.MATNR));
    return Array.from(materials);
  }

  getMaterialCount(material: string): number {
    return this.purchaseOrders.filter(order => order.MATNR === material).length;
  }

  getMaterialTotal(material: string): string {
    const total = this.purchaseOrders
      .filter(order => order.MATNR === material)
      .reduce((sum, item) => sum + (parseFloat(item.MENGE) || 0), 0);
    return `${total.toFixed(2)} ${this.purchaseOrders[0]?.MEINS || 'KG'}`;
  }

  getOverdueCount(): number {
    return this.purchaseOrders.filter(order => {
      const today = new Date();
      const delivery = new Date(order.LFDAT);
      const diffTime = delivery.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays < 0;
    }).length;
  }
}
