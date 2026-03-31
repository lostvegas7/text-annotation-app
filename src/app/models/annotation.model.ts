export interface Annotation {
  id: string;
  articleId: string;
  text: string;
  startOffset: number;
  endOffset: number;
  color: AnnotationColor;
  note: string;
  createdAt: Date;
}

export type AnnotationColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

// Добавляем вспомогательную функцию для проверки типа
export function isAnnotationColor(color: string): color is AnnotationColor {
  return ['yellow', 'green', 'blue', 'pink', 'orange'].includes(color);
}
