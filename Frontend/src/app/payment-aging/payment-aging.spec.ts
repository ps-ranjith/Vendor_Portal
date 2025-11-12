import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentAgingComponent } from './payment-aging';

describe('PaymentAging', () => {
  let component: PaymentAgingComponent;
  let fixture: ComponentFixture<PaymentAgingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentAgingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentAgingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
