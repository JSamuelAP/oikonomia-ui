import { I18nPluralPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { TagModule } from 'primeng/tag';

import { Category } from '@shared/category/models/category';
import { FLOW_TYPE_DISPLAY, FlowType } from '@shared/models/flow-type';
import { CategoryHighlight } from '@categories/models/category-highlight';

import { CategoryListItem } from '../category-list-item/category-list-item';

@Component({
  imports: [CategoryListItem, I18nPluralPipe, TagModule],
  selector: 'app-category-list',
  templateUrl: './category-list.html',
})
export class CategoryList {
  readonly categories = input<Category[]>([]);
  readonly flowType = input.required<FlowType>();
  readonly highlighted = input<CategoryHighlight | null>(null);
  readonly show = output<Category>();
  readonly edit = output<Category>();
  readonly delete = output<Category>();

  protected highlightTokenFor(category: Category): number | null {
    const highlighted = this.highlighted();
    return highlighted?.name === category.name && highlighted.flowType === category.flowType ? highlighted.token : null;
  }

  protected readonly display = computed(() => FLOW_TYPE_DISPLAY[this.flowType()]);
  protected readonly tagMap = {
    '=0': 'Sin categorías',
    '=1': '# categoría',
    other: '# categorías',
  };
}
