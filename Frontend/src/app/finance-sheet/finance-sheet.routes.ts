
import { Routes } from '@angular/router';
import { InvoiceDataComponent } from '../invoice-data/invoice-data';
import { PaymentAgingComponent } from '../payment-aging/payment-aging';
import { CreditDebitMemoComponent } from '../credit-debit-memo/credit-debit-memo';
import { FinanceSheetComponent } from './finance-sheet';

export const FINANCE_SHEET_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'finance-sheet',
    pathMatch: 'full'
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
