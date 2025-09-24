import React from 'react';
import { Pin, PinOff, Lock, Trash2, Edit3 } from 'lucide-react';

const NoteItem = ({ 
  note, 
  isSelected, 
  onSelect, 
  onTogglePin, 
  onDelete, 
  onEdit 
}) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const getPreview = (content) => {
    const text = stripHtml(content);
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  };

  return (
    <div
      className={`note-item p-3 border-b border-gray-200 cursor-pointer transition-colors hover:bg-gray-50 ${
        isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
      } ${note.pinned ? 'bg-yellow-50' : ''}`}
      onClick={() => onSelect(note)}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {note.pinned && (
            <Pin size={16} className="text-yellow-600 flex-shrink-0" />
          )}
          {note.isEncrypted && (
            <Lock size={16} className="text-gray-500 flex-shrink-0" />
          )}
          <h3 className="font-medium text-gray-900 truncate">
            {note.title || 'Untitled Note'}
          </h3>
        </div>
        
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(note.id);
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title={note.pinned ? 'Unpin note' : 'Pin note'}
          >
            {note.pinned ? (
              <Pin size={14} className="text-yellow-600" />
            ) : (
              <PinOff size={14} className="text-gray-400" />
            )}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="Edit note"
          >
            <Edit3 size={14} className="text-gray-500" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            className="p-1 rounded hover:bg-red-100 transition-colors"
            title="Delete note"
          >
            <Trash2 size={14} className="text-red-500" />
          </button>
        </div>
      </div>
      
      {note.content && (
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
          {getPreview(note.content)}
        </p>
      )}
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{formatDate(note.updatedAt)}</span>
        {note.tags && note.tags.length > 0 && (
          <div className="flex gap-1">
            {note.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 rounded-full"
              >
                {tag}
              </span>
            ))}
            {note.tags.length > 2 && (
              <span className="px-2 py-1 bg-gray-100 rounded-full">
                +{note.tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NoteItem;
