import { afterRenderEffect, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Eye } from '@primeicons/angular/eye';
import { Pencil } from '@primeicons/angular/pencil';
import { Trash } from '@primeicons/angular/trash';
import { ButtonModule } from 'primeng/button';

import { Category } from '@shared/category/models/category';

@Component({
  imports: [ButtonModule, Eye, Pencil, Trash],
  selector: 'app-category-list-item',
  templateUrl: './category-list-item.html',
})
export class CategoryListItem {
  readonly category = input.required<Category>();
  /** Cada valor nuevo destella la fila; con una clase CSS no se repetiría si ya estaba resaltada. */
  readonly highlightToken = input<number | null>(null);
  readonly show = output<Category>();
  readonly edit = output<Category>();
  readonly delete = output<Category>();

  private readonly row = viewChild.required<ElementRef<HTMLLIElement>>('row');

  constructor() {
    afterRenderEffect(() => {
      if (this.highlightToken() === null) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const row = this.row().nativeElement;
      const color = getComputedStyle(row).getPropertyValue('--p-accent-100');
      row.animate([{ backgroundColor: color }, {}], { duration: 750, iterations: 2, easing: 'ease-out' });
    });
  }

  protected handleShowClick() {
    this.show.emit(this.category());
  }

  protected handleEditClick() {
    this.edit.emit(this.category());
  }

  protected handleDeleteClick() {
    this.delete.emit(this.category());
  }
}
