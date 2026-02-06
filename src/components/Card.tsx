import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface CardProps {
  id: string;
  title: string;
  columnTitle?: string;
}

export const Card: React.FC<CardProps> = ({ id, title }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-3 rounded border border-gray-200 hover:shadow-sm cursor-move ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <p className="text-sm text-gray-700">{title}</p>
    </div>
  );
};