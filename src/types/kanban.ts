export interface Card {
  id: string;
  title: string;
  columnId: string;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface KanbanState {
  columns: Column[];
  cards: Card[];
}

export type ColumnId = 'todo' | 'in-progress' | 'done';

export interface DragEndData {
  activeId: string;
  overId: string | null;
}
