import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BudgetTable } from './budget-table';

describe('BudgetTable', () => {
  let component: BudgetTable;
  let fixture: ComponentFixture<BudgetTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetTable],
    }).compileComponents();

    fixture = TestBed.createComponent(BudgetTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('invites to create the first budget when the month is open', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Aún no hay presupuestos');
    expect(el.querySelector('td button')).not.toBeNull();
  });

  it('shows a past-tense message without button when the month is closed', async () => {
    fixture.componentRef.setInput('monthClosed', true);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No hubo presupuestos');
    expect(el.querySelector('td button')).toBeNull();
  });
});
