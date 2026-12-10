import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoryForm } from './category-form';

describe('CategoryForm', () => {
  let component: CategoryForm;
  let fixture: ComponentFixture<CategoryForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('locks the flow type when editing', async () => {
    const flowType = () => fixture.nativeElement.querySelector('p-togglebutton');
    expect(flowType().getAttribute('data-p-disabled')).toBe('false');

    fixture.componentRef.setInput('initialValue', { name: 'Comida', flowType: 'INCOME' });
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('#name').value).toBe('Comida');
    expect(flowType().getAttribute('data-p-disabled')).toBe('true');
  });
});
