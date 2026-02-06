import React from 'react';
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import { Column } from './Column';
import { useKanban } from '../context/KanbanContext';

export const KanbanBoard: React.FC = () => {
  const { state, moveCard, reorderCards } = useKanban();
  const [activeCard, setActiveCard] = React.useState<{
    id: string;
    title: string;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const card = state.cards.find(c => c.id === String(event.active.id));
    if (card) setActiveCard({ id: card.id, title: card.title });
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeCard = state.cards.find(c => c.id === String(active.id));
    if (!activeCard) return;

    const activeColumn = state.columns.find(col =>
      col.cardIds.includes(activeCard.id)
    );
    const overColumn = state.columns.find(col =>
      col.cardIds.includes(String(over.id))
    );

    if (activeColumn && overColumn && activeColumn.id !== overColumn.id) {
      moveCard(activeCard.id, overColumn.id);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeCard = state.cards.find(c => c.id === String(active.id));
    if (!activeCard) return;

    const activeColumn = state.columns.find(col =>
      col.cardIds.includes(activeCard.id)
    );
    const overColumn = state.columns.find(col =>
      col.cardIds.includes(String(over.id))
    );

    if (!activeColumn || !overColumn) return;

    if (activeColumn.id === overColumn.id) {
      const oldIndex = activeColumn.cardIds.indexOf(activeCard.id);
      const newIndex = overColumn.cardIds.indexOf(String(over.id));
      if (oldIndex !== newIndex) {
        reorderCards(activeColumn.id, oldIndex, newIndex);
      }
    } else {
      moveCard(
        activeCard.id,
        overColumn.id,
        overColumn.cardIds.indexOf(String(over.id))
      );
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto px-4 py-8 max-w-full">
          {/* Header */}
          <header className="mb-10 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Kanban Board
            </h1>
            <p className="text-gray-600">
              Organize your work with drag and drop
            </p>
          </header>
          
          {/* Kanban Columns - Horizontal Layout */}
          <div className="relative">
            <div className="flex gap-6 overflow-x-auto pb-8 px-4">
              {state.columns.map((column) => {
                const cardCount = column.cardIds.length;
                return (
                  <div
                    key={column.id}
                    className="flex-shrink-0 w-72 bg-white rounded-lg shadow-sm border border-gray-200"
                  >
                    <Column
                      id={column.id}
                      title={column.title}
                      cardIds={column.cardIds}
                      cardCount={cardCount}
                    />
                  </div>
                );
              })}
            </div>
            
            {/* Scroll hint */}
            <div className="text-center mt-4 text-sm text-gray-500">
              ← Scroll horizontally to see all columns →
            </div>
          </div>
        </div>
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {activeCard ? (
          <div className="bg-white p-3 rounded-lg shadow-xl border border-gray-300 cursor-move transform rotate-1">
            <div className="text-sm text-gray-800">
              {activeCard.title}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};