import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionTable } from './transaction-table';

describe('TransactionTable', () => {
  let component: TransactionTable;
  let fixture: ComponentFixture<TransactionTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionTable],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('invites to create the first transaction when the month is open', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Aún no hay transacciones');
    expect(el.querySelector('td button')).not.toBeNull();
  });

  it('shows a past-tense message without button when the month is closed', async () => {
    fixture.componentRef.setInput('monthClosed', true);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No hubo transacciones');
    expect(el.querySelector('td button')).toBeNull();
  });
});
