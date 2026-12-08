import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BudgetForm } from './budget-form';

describe('BudgetForm', () => {
  let component: BudgetForm;
  let fixture: ComponentFixture<BudgetForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BudgetForm],
    }).compileComponents();

    fixture = TestBed.createComponent(BudgetForm);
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
      id: 'b1',
      month: 1,
      year: 2026,
      expectedAmount: 10,
      actualAmount: 0,
      remainingAmount: 10,
      category: { id: 'x', name: 'Gimnasio', flowType: 'EXPENSE', deleted: true },
    });
    fixture.detectChanges();
    const categoryId = component['budgetForm'].categoryId;

    expect(categoryId().touched()).toBe(true);

    expect(categoryId().errors()).toEqual([
      expect.objectContaining({ kind: 'deletedCategory', message: 'La categoría fue eliminada. Elige otra.' }),
    ]);

    categoryId().value.set('y');
    expect(categoryId().errors()).toEqual([]);
  });
});
