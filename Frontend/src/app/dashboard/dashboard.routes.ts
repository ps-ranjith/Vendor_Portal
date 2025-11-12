import { Routes } from '@angular/router';
import { VendorDashboardComponent } from '../vendor-dashboard/vendor-dashboard';
import { RequestQuotation } from '../request-quotation/request-quotation';
import { PurchaseOrderComponent } from '../purchase-order/purchase-order';
import { GoodsReceiptComponent } from '../goods-receipt/goods-receipt';
import { FinanceSheetComponent } from '../finance-sheet/finance-sheet';
import { InvoiceDataComponent } from '../invoice-data/invoice-data';
import { PaymentAgingComponent } from '../payment-aging/payment-aging';
import { CreditDebitMemoComponent } from '../credit-debit-memo/credit-debit-memo';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'vendor-dashboard',
    pathMatch: 'full'
  },
  {
    path: 'vendor-dashboard',
    component: VendorDashboardComponent,
    children: [
      {
        path: 'request-quotation',
        component: RequestQuotation
      },
      {
        path: 'purchase-order',
        component: PurchaseOrderComponent
      },
      {
        path: 'goods-receipt',
        component: GoodsReceiptComponent
      }
    ]
  },
  {
    path: 'finance-sheet',
    component: FinanceSheetComponent,
    children: [
      {
        path: 'invoice',
        component: InvoiceDataComponent
      },
      {
        path: 'payment-aging',
        component: PaymentAgingComponent
      },
      {
        path: 'credit-debit-memo',
        component: CreditDebitMemoComponent
      }
    ]
  }
];
