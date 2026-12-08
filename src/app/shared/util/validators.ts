import { SchemaPath, validate } from '@angular/forms/signals';

import { CategoryReference } from '@shared/category/models/category-reference';

export function notBlank(path: SchemaPath<string>, message = 'Este campo es obligatorio'): void {
  validate(path, ({ value }) => {
    const current = value();
    return current.length > 0 && current.trim().length === 0 ? { kind: 'blank', message } : null;
  });
}

// Misma regla que la API: no se puede guardar con una categoría eliminada.
export function notDeletedCategory(path: SchemaPath<string>, category: () => CategoryReference | undefined): void {
  validate(path, ({ value }) => {
    const current = category();
    return current?.deleted && value() === current.id
      ? { kind: 'deletedCategory', message: 'La categoría fue eliminada. Elige otra.' }
      : null;
  });
}
