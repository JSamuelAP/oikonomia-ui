import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionForm } from './transaction-form';

describe('TransactionForm', () => {
  let component: TransactionForm;
  let fixture: ComponentFixture<TransactionForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionForm);
    fixture.componentRef.setInput('categories', []);
    fixture.detectChanges();
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects the current category when it was deleted', () => {
    fixture.componentRef.setInput('initialValue', {
      id: 't1',
      amount: 10,
      date: '2026-01-01',
      notes: '',
      category: { id: 'x', name: 'Gimnasio', flowType: 'EXPENSE', deleted: true },
    });
    fixture.detectChanges();
    const categoryId = component['transactionForm'].categoryId;

    expect(categoryId().touched()).toBe(true);

    expect(categoryId().errors()).toEqual([
      expect.objectContaining({ kind: 'deletedCategory', message: 'La categoría fue eliminada. Elige otra.' }),
    ]);

    categoryId().value.set('y');
    expect(categoryId().errors()).toEqual([]);
  });
});
