import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Category } from '@shared/category/models/category';

import { CategoryListItem } from './category-list-item';

describe('CategoryListItem', () => {
  let component: CategoryListItem;
  let fixture: ComponentFixture<CategoryListItem>;
  const mockCategory: Category = { id: '1', name: 'Comida', flowType: 'EXPENSE' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryListItem],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryListItem);
    fixture.componentRef.setInput('category', mockCategory);
    fixture.detectChanges();
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('flashes again on every new highlight token', async () => {
    const animate = vi.fn();
    const originalAnimate = HTMLElement.prototype.animate;
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    HTMLElement.prototype.animate = animate;

    try {
      fixture.componentRef.setInput('highlightToken', 1);
      await fixture.whenStable();
      fixture.componentRef.setInput('highlightToken', 2);
      await fixture.whenStable();

      expect(animate).toHaveBeenCalledTimes(2);
    } finally {
      HTMLElement.prototype.animate = originalAnimate;
      vi.unstubAllGlobals();
    }
  });

  it('emits edit with the category', () => {
    let edited: Category | undefined;
    component.edit.subscribe((c) => (edited = c));

    fixture.nativeElement.querySelector('button[aria-label="Editar categoría"]').click();

    expect(edited).toEqual(mockCategory);
  });
});
