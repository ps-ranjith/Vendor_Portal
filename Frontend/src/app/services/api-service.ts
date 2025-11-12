import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  URL = 'http://localhost:3000/';

  constructor(private http: HttpClient) { }

  getInquiryData() {
    // Use session-based authentication instead of hardcoded Basic Auth
    const headers = {
      'Content-Type': 'application/json'
    }
    return this.http.get(this.URL + 'inquiry', {
      headers,
      withCredentials: true
    });
  }

  getPurchaseOrders() {
    return this.http.get(this.URL + 'vendorPurchaseOrders', {
      withCredentials: true
    });
  }

  getUserDetails() {
    return this.http.get(this.URL + 'userDetails', {
      withCredentials: true
    });
  }

  getSalesOrders() {
    return this.http.get(this.URL + 'salesOrders', {
      withCredentials: true
    });
  }

  getDeliveries() {
    return this.http.get(this.URL + 'listDeliveries', {
      withCredentials: true
    });
  }

  getInvoices() {
    return this.http.get(this.URL + 'vendorInvoices', {
      withCredentials: true
    });
  }

  getPaymentAging() {
    return this.http.get<any>('http://localhost:3000/vendorPaymentAging', { withCredentials: true });
  }

  getCreditDebitMemos() {
    return this.http.get(this.URL + 'vendorCreditDebitMemo', {
      withCredentials: true
    });
  }

  getGoodsReceipt() {
    return this.http.get(this.URL + 'vendorGoodsReceipt', {
      withCredentials: true
    });
  }

  getOverallSales() {
    return this.http.get(this.URL + 'overallSales', {
      withCredentials: true
    });
  }

  getInvoicePdf(lifnr: string, belnr: string) {
    return this.http.get('http://localhost:3000/api/vendor/invoicePdf', {
      params: { LIFNR: lifnr, BELNR: belnr },
      responseType: 'blob',
      withCredentials: true
    });
  }

  logout() {
    return this.http.post(this.URL + 'logout', {}, {
      withCredentials: true
    });
  }
}
