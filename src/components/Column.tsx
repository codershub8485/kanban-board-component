import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card } from './Card';
import { useKanban } from '../context/KanbanContext';

interface ColumnProps {
  id: string;
  title: string;
  cardIds: string[];
  cardCount: number;
}

export const Column: React.FC<ColumnProps> = ({ id, title, cardIds, cardCount }) => {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const { addCard, state } = useKanban();

  const { setNodeRef } = useDroppable({ id });

  const cards = cardIds
    .map(cardId => state.cards.find(card => card.id === cardId))
    .filter(Boolean);

  const handleAddCard = () => {
    if (!newCardTitle.trim()) return;
    addCard(id, newCardTitle.trim());
    setNewCardTitle('');
    setIsAddingCard(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    }
  };

  return (
    <div className="h-full flex flex-col p-4">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-gray-800">{title}</h2>
          <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded">
            {cardCount}
          </span>
        </div>
        <button
          onClick={() => setIsAddingCard(true)}
          className="text-gray-500 hover:text-gray-700 text-xl"
        >
          +
        </button>
      </div>

      {/* Cards Container */}
      <div
        ref={setNodeRef}
        className="flex-1 min-h-[300px] space-y-2"
      >
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {cards.map(card => (
            <Card 
              key={card!.id} 
              id={card!.id} 
              title={card!.title}
              columnTitle={title}
            />
          ))}
        </SortableContext>

        {/* Add Card Input */}
        {isAddingCard && (
          <div className="mt-2">
            <input
              autoFocus
              value={newCardTitle}
              onChange={e => setNewCardTitle(e.target.value)}
              onBlur={handleAddCard}
              onKeyDown={handleKeyDown}
              placeholder="Enter card title..."
              className="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-400"
            />
          </div>
        )}
      </div>

      {/* Add Card Button */}
      <button
        onClick={() => setIsAddingCard(true)}
        className="mt-4 w-full text-left text-sm text-gray-600 hover:text-gray-800 border border-dashed border-gray-300 rounded px-3 py-2 hover:border-gray-400"
      >
        + Add card
      </button>
    </div>
  );
};