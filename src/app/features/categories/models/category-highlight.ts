import { CategoryFormValue } from './category-form-value';

export interface CategoryHighlight extends CategoryFormValue {
  /** Cambia en cada guardado para repetir el destello aunque sea la misma categoría. */
  token: number;
}
