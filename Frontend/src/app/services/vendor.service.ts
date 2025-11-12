import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  LoginRequest, 
  LoginResponse, 
  VendorProfile, 
  RFQResponse, 
  PurchaseOrderResponse, 
  GoodsReceiptResponse, 
  InvoiceResponse, 
  PaymentAgingResponse, 
  CreditDebitMemoResponse,
  ApiResponse
} from '../models/vendor.models';

@Injectable({
  providedIn: 'root'
})
export class VendorService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Authentication
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials, {
      withCredentials: true
    });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, {
      withCredentials: true
    });
  }

  // Vendor Profile
  getVendorProfile(): Observable<ApiResponse<VendorProfile>> {
    return this.http.get<ApiResponse<VendorProfile>>(`${this.apiUrl}/vendorProfile`, {
      withCredentials: true
    });
  }

  // RFQ Management
  getVendorRFQ(): Observable<RFQResponse> {
    return this.http.get<RFQResponse>(`${this.apiUrl}/vendorRfq`, {
      withCredentials: true
    });
  }

  // Purchase Orders
  getVendorPurchaseOrders(): Observable<PurchaseOrderResponse> {
    return this.http.get<PurchaseOrderResponse>(`${this.apiUrl}/vendorPurchaseOrders`, {
      withCredentials: true
    });
  }

  // Goods Receipt
  getVendorGoodsReceipt(): Observable<GoodsReceiptResponse> {
    return this.http.get<GoodsReceiptResponse>(`${this.apiUrl}/vendorGoodsReceipt`, {
      withCredentials: true
    });
  }

  // Invoices
  getVendorInvoices(): Observable<InvoiceResponse> {
    return this.http.get<InvoiceResponse>(`${this.apiUrl}/vendorInvoices`, {
      withCredentials: true
    });
  }

  // Invoice PDF
  getInvoicePdf(vendorId: string, vendorBelnr: string): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/api/vendor/invoicePdf`, 
      { VENDOR_ID: vendorId, VENDOR_BELNR: vendorBelnr }, 
      { 
        responseType: 'blob',
        withCredentials: true 
      }
    );
  }

  // Payment Aging
  getVendorPaymentAging(): Observable<PaymentAgingResponse> {
    return this.http.get<PaymentAgingResponse>(`${this.apiUrl}/vendorPaymentAging`, {
      withCredentials: true
    });
  }

  // Credit/Debit Memos
  getVendorCreditDebitMemo(): Observable<CreditDebitMemoResponse> {
    return this.http.get<CreditDebitMemoResponse>(`${this.apiUrl}/vendorCreditDebitMemo`, {
      withCredentials: true
    });
  }
}
