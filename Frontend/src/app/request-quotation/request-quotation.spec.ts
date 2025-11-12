import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestQuotation } from './request-quotation';

describe('RequestQuotation', () => {
  let component: RequestQuotation;
  let fixture: ComponentFixture<RequestQuotation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequestQuotation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestQuotation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
