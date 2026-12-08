import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategorySelect } from './category-select';

describe('CategorySelect', () => {
  let component: CategorySelect;
  let fixture: ComponentFixture<CategorySelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategorySelect],
    }).compileComponents();

    fixture = TestBed.createComponent(CategorySelect);
    fixture.componentRef.setInput('categories', []);
    fixture.detectChanges();
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links the label to the select input', () => {
    const element: HTMLElement = fixture.nativeElement;
    const label = element.querySelector('label')!;

    expect(label.textContent?.trim()).toBe('Categoría');
    expect(element.querySelector(`p-select #${label.htmlFor}`)).not.toBeNull();
  });

  it('adds the deleted current category as a disabled option in its group', () => {
    fixture.componentRef.setInput('current', { id: 'x', name: 'Gimnasio', flowType: 'EXPENSE', deleted: true });

    const [expenses, incomes] = component['groups']();
    expect(expenses.items).toEqual([
      expect.objectContaining({ label: 'Gimnasio (eliminada)', value: 'x', disabled: true }),
    ]);
    expect(incomes.items).toEqual([]);
  });

  it('replaces a stale active entry with the deleted current category', () => {
    const category = { id: 'x', name: 'Gimnasio', flowType: 'EXPENSE' as const };
    fixture.componentRef.setInput('categories', [category]);
    fixture.componentRef.setInput('current', { ...category, deleted: true });

    expect(component['groups']()[0].items).toEqual([
      expect.objectContaining({ label: 'Gimnasio (eliminada)', value: 'x', disabled: true }),
    ]);
  });

  it('does not duplicate an active current category', () => {
    const category = { id: 'x', name: 'Comida', flowType: 'EXPENSE' as const };
    fixture.componentRef.setInput('categories', [category]);
    fixture.componentRef.setInput('current', { ...category, deleted: false });

    expect(component['groups']()[0].items).toHaveLength(1);
  });
});
