import React, { useState } from 'react';
import { Search, Plus, Filter } from 'lucide-react';
import NoteItem from './NoteItem';

const NotesList = ({ 
  notes, 
  selectedNote, 
  onSelectNote, 
  onTogglePin, 
  onDeleteNote, 
  onEditNote,
  onCreateNote
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);

  const filteredNotes = notes.filter(note => {
    const matchesSearch = !searchQuery || 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (note.tags && note.tags.some(tag => 
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      ));
    
    const matchesFilter = !showPinnedOnly || note.pinned;
    
    return matchesSearch && matchesFilter;
  });

  const pinnedNotes = filteredNotes.filter(note => note.pinned);
  const regularNotes = filteredNotes.filter(note => !note.pinned);

  return (
    <div className="notes-list h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={onCreateNote}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              title="Create new note"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showPinnedOnly}
              onChange={(e) => setShowPinnedOnly(e.target.checked)}
              className="rounded border-gray-300"
            />
            Show pinned only
          </label>
        </div>
      </div>

      {/* Notes */}
      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {searchQuery ? (
              <div>
                <Search size={48} className="mx-auto mb-4 text-gray-300" />
                <p>No notes found matching "{searchQuery}"</p>
              </div>
            ) : (
              <div>
                <Plus size={48} className="mx-auto mb-4 text-gray-300" />
                <p>No notes yet</p>
                <p className="text-sm">Create your first note to get started</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* Pinned Notes */}
            {pinnedNotes.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200">
                  <h3 className="text-sm font-medium text-yellow-800">Pinned Notes</h3>
                </div>
                {pinnedNotes.map(note => (
                  <NoteItem
                    key={note.id}
                    note={note}
                    isSelected={selectedNote?.id === note.id}
                    onSelect={onSelectNote}
                    onTogglePin={onTogglePin}
                    onDelete={onDeleteNote}
                    onEdit={onEditNote}
                  />
                ))}
              </div>
            )}

            {/* Regular Notes */}
            {regularNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-sm font-medium text-gray-700">All Notes</h3>
                  </div>
                )}
                {regularNotes.map(note => (
                  <NoteItem
                    key={note.id}
                    note={note}
                    isSelected={selectedNote?.id === note.id}
                    onSelect={onSelectNote}
                    onTogglePin={onTogglePin}
                    onDelete={onDeleteNote}
                    onEdit={onEditNote}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-sm text-gray-600">
          {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
          {pinnedNotes.length > 0 && ` (${pinnedNotes.length} pinned)`}
        </div>
      </div>
    </div>
  );
};

export default NotesList;
