import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Card, Column, KanbanState } from '../types/kanban';

interface KanbanContextType {
  state: KanbanState;
  addCard: (columnId: string, title: string) => void;
  deleteCard: (cardId: string) => void;
  updateCardTitle: (cardId: string, title: string) => void;
  moveCard: (cardId: string, newColumnId: string, newIndex?: number) => void;
  reorderCards: (columnId: string, oldIndex: number, newIndex: number) => void;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

const initialColumns: Column[] = [
  { id: 'todo', title: 'Todo', cardIds: [] },
  { id: 'in-progress', title: 'In Progress', cardIds: [] },
  { id: 'done', title: 'Done', cardIds: [] },
];

const initialCards: Card[] = [
  { id: '1', title: 'Setup project structure', columnId: 'todo' },
  { id: '2', title: 'Create TypeScript types', columnId: 'todo' },
  { id: '3', title: 'Implement drag and drop', columnId: 'in-progress' },
  { id: '4', title: 'Add responsive design', columnId: 'done' },
];

initialColumns.forEach(column => {
  column.cardIds = initialCards
    .filter(card => card.columnId === column.id)
    .map(card => card.id);
});

export const KanbanProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<KanbanState>({
    columns: initialColumns,
    cards: initialCards,
  });

  const addCard = (columnId: string, title: string) => {
    const newCard: Card = {
      id: Date.now().toString(),
      title,
      columnId,
    };

    setState(prev => ({
      ...prev,
      cards: [...prev.cards, newCard],
      columns: prev.columns.map(column =>
        column.id === columnId
          ? { ...column, cardIds: [...column.cardIds, newCard.id] }
          : column
      ),
    }));
  };

  const deleteCard = (cardId: string) => {
    setState(prev => {
      const card = prev.cards.find(c => c.id === cardId);
      if (!card) return prev;

      return {
        ...prev,
        cards: prev.cards.filter(c => c.id !== cardId),
        columns: prev.columns.map(column =>
          column.id === card.columnId
            ? { ...column, cardIds: column.cardIds.filter(id => id !== cardId) }
            : column
        ),
      };
    });
  };

  const updateCardTitle = (cardId: string, title: string) => {
    setState(prev => ({
      ...prev,
      cards: prev.cards.map(card =>
        card.id === cardId ? { ...card, title } : card
      ),
    }));
  };

  const moveCard = (cardId: string, newColumnId: string, newIndex?: number) => {
    setState(prev => {
      const card = prev.cards.find(c => c.id === cardId);
      if (!card) return prev;

      const oldColumnId = card.columnId;
      
      return {
        ...prev,
        cards: prev.cards.map(c =>
          c.id === cardId ? { ...c, columnId: newColumnId } : c
        ),
        columns: prev.columns.map(column => {
          if (column.id === oldColumnId) {
            return {
              ...column,
              cardIds: column.cardIds.filter(id => id !== cardId),
            };
          }
          if (column.id === newColumnId) {
            const newCardIds = [...column.cardIds];
            const targetIndex = newIndex !== undefined ? newIndex : newCardIds.length;
            newCardIds.splice(targetIndex, 0, cardId);
            return {
              ...column,
              cardIds: newCardIds,
            };
          }
          return column;
        }),
      };
    });
  };

  const reorderCards = (columnId: string, oldIndex: number, newIndex: number) => {
    setState(prev => ({
      ...prev,
      columns: prev.columns.map(column => {
        if (column.id === columnId) {
          const newCardIds = [...column.cardIds];
          const [movedCardId] = newCardIds.splice(oldIndex, 1);
          newCardIds.splice(newIndex, 0, movedCardId);
          return { ...column, cardIds: newCardIds };
        }
        return column;
      }),
    }));
  };

  return (
    <KanbanContext.Provider
      value={{
        state,
        addCard,
        deleteCard,
        updateCardTitle,
        moveCard,
        reorderCards,
      }}
    >
      {children}
    </KanbanContext.Provider>
  );
};

export const useKanban = () => {
  const context = useContext(KanbanContext);
  if (context === undefined) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
};
