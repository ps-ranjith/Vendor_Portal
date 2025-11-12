// Vendor-specific data models and interfaces

export interface LoginRequest {
  VENDOR_ID: string;
  VENDOR_PWD: string;
}

export interface LoginResponse {
  status: string;
  message: string;
}

export interface VendorProfile {
  VENDOR_ID?: string;
  VENDOR_NAME?: string;
  VENDOR_ADDRESS?: string;
  VENDOR_CITY?: string;
  VENDOR_STATE?: string;
  VENDOR_COUNTRY?: string;
  VENDOR_POSTAL_CODE?: string;
  VENDOR_PHONE?: string;
  VENDOR_EMAIL?: string;
  VENDOR_CONTACT_PERSON?: string;
  VENDOR_TAX_ID?: string;
  VENDOR_PAYMENT_TERMS?: string;
  VENDOR_CURRENCY?: string;
}

export interface VendorProfileData {
  LIFNR: string;
  NAME1: string;
  LAND1: string;
  ORT01: string;
  PSTLZ: string;
  REGIO: string;
  STRAS: string;
  KTOKK: string;
}

export interface RFQItem {
  RFQ_NUMBER: string;
  RFQ_DATE: string;
  MATERIAL_CODE: string;
  MATERIAL_DESCRIPTION: string;
  QUANTITY: number;
  UNIT: string;
  DELIVERY_DATE: string;
  STATUS: string;
}

export interface RFQResponse {
  status: string;
  message: string;
  data: RFQItem[];
}

export interface PurchaseOrder {
  PO_NUMBER: string;
  PO_DATE: string;
  MATERIAL_CODE: string;
  MATERIAL_DESCRIPTION: string;
  QUANTITY: number;
  UNIT: string;
  DELIVERY_DATE: string;
  NET_PRICE: number;
  CURRENCY: string;
  STATUS: string;
}

export interface PurchaseOrderResponse {
  status: string;
  message: string;
  data: PurchaseOrder[];
}

export interface GoodsReceipt {
  GR_NUMBER: string;
  GR_DATE: string;
  PO_NUMBER: string;
  MATERIAL_CODE: string;
  MATERIAL_DESCRIPTION: string;
  QUANTITY_RECEIVED: number;
  UNIT: string;
  STATUS: string;
}

export interface GoodsReceiptResponse {
  status: string;
  message: string;
  data: GoodsReceipt[];
}

export interface Invoice {
  INVOICE_NUMBER: string;
  INVOICE_DATE: string;
  PO_NUMBER: string;
  MATERIAL_CODE: string;
  MATERIAL_DESCRIPTION: string;
  QUANTITY: number;
  UNIT: string;
  NET_AMOUNT: number;
  TAX_AMOUNT: number;
  TOTAL_AMOUNT: number;
  CURRENCY: string;
  STATUS: string;
}

export interface InvoiceResponse {
  status: string;
  message: string;
  data: Invoice[];
}

export interface PaymentAging {
  VENDOR_ID: string;
  INVOICE_NUMBER: string;
  INVOICE_DATE: string;
  DUE_DATE: string;
  AMOUNT: number;
  CURRENCY: string;
  DAYS_OVERDUE: number;
  STATUS: string;
}

export interface PaymentAgingResponse {
  status: string;
  message: string;
  data: PaymentAging[];
}

export interface CreditDebitMemo {
  MEMO_NUMBER: string;
  MEMO_DATE: string;
  INVOICE_NUMBER: string;
  MEMO_TYPE: string;
  AMOUNT: number;
  CURRENCY: string;
  REASON: string;
  STATUS: string;
}

export interface CreditDebitMemoResponse {
  status: string;
  message: string;
  data: CreditDebitMemo[];
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}
