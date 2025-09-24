import React, { useState, useEffect } from 'react';
import { Save, X, Edit3, Settings, Lock } from 'lucide-react';
import NotesList from './components/NotesList';
import SimpleRichTextEditor from './components/SimpleRichTextEditor';
import AIFeatures from './components/AIFeatures';
import NoteEncryptionComponent from './components/NoteEncryption';
import ForceLTRInput from './components/ForceLTRInput';
import AIConfig from './components/AIConfig';
import EncryptModal from './components/EncryptModal';
import DecryptModal from './components/DecryptModal';
import database from './utils/database';
import { NoteEncryption } from './utils/encryption';
import { AIService } from './services/aiService';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentContent, setCurrentContent] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [currentTags, setCurrentTags] = useState([]);
  const [currentSummary, setCurrentSummary] = useState('');
  const [grammarErrors, setGrammarErrors] = useState([]);
  const [glossaryTerms, setGlossaryTerms] = useState([]);
  const [showAIConfig, setShowAIConfig] = useState(false);
  const [showEncryptModal, setShowEncryptModal] = useState(false);
  const [showDecryptModal, setShowDecryptModal] = useState(false);
  const [notePassword, setNotePassword] = useState('');
  const [error, setError] = useState(null);

  // Error boundary effect
  useEffect(() => {
    const handleError = (error) => {
      console.error('App error:', error);
      setError(error.message);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      setError(event.reason?.message || 'Unknown error');
    });

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleError);
    };
  }, []);

  // Initialize database and load notes
  useEffect(() => {
    const initApp = async () => {
      try {
        console.log('Initializing app...');
        // Initialize database with timeout
        const dbPromise = database.init();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Database init timeout')), 5000)
        );
        
        await Promise.race([dbPromise, timeoutPromise]);
        console.log('Database initialized');
        
        const allNotes = await database.getAllNotes();
        console.log('Notes loaded:', allNotes);
        setNotes(allNotes);
        
        // Initialize AI service with saved API key or default key
        const savedApiKey = localStorage.getItem('gemini_api_key') || 'AIzaSyDLzWDR6Qcg1Ax5DmUzETUaU-0YdM5Jlu0';
        if (savedApiKey) {
          AIService.initialize(savedApiKey);
        }
        console.log('App initialization complete');
      } catch (error) {
        console.error('Failed to initialize app:', error);
        // Set empty notes array on error to prevent infinite loading
        setNotes([]);
        // Still try to initialize AI service even if database fails
        try {
          const savedApiKey = localStorage.getItem('gemini_api_key') || 'AIzaSyDLzWDR6Qcg1Ax5DmUzETUaU-0YdM5Jlu0';
          if (savedApiKey) {
            AIService.initialize(savedApiKey);
          }
        } catch (aiError) {
          console.error('AI service initialization failed:', aiError);
        }
      } finally {
        console.log('Setting loading to false');
        setIsLoading(false);
      }
    };

    // Add a small delay to ensure DOM is ready
    setTimeout(initApp, 100);
  }, []);

  // Load note data when selected note changes (only if not encrypted or already decrypted)
  useEffect(() => {
    if (selectedNote) {
      // Only load content if note is not encrypted or is already decrypted
      if (!selectedNote.isEncrypted || selectedNote.isDecrypted) {
        // Only set content if it's different from current content to avoid overriding user input
        if (selectedNote.content !== currentContent) {
          setCurrentContent(selectedNote.content || '');
        }
        if (selectedNote.title !== currentTitle) {
          setCurrentTitle(selectedNote.title || '');
        }
        if (JSON.stringify(selectedNote.tags) !== JSON.stringify(currentTags)) {
          setCurrentTags(selectedNote.tags || []);
        }
        if (selectedNote.summary !== currentSummary) {
          setCurrentSummary(selectedNote.summary || '');
        }
        setIsEditing(false);
      } else {
        // Clear content for encrypted notes that haven't been decrypted
        setCurrentTitle(selectedNote.title || '');
        setCurrentContent('[ENCRYPTED - Enter password to view]');
        setCurrentTags([]);
        setCurrentSummary('');
        setIsEditing(false);
      }
    } else {
      setCurrentTitle('');
      setCurrentContent('');
      setCurrentTags([]);
      setCurrentSummary('');
      setIsEditing(false);
    }
  }, [selectedNote?.id]); // Only run when note ID changes, not when note object changes

  const handleCreateNote = async () => {
    try {
      console.log('Creating new note...');
      const newNote = {
        title: 'Untitled Note',
        content: '',
        tags: [],
        summary: '',
        pinned: false,
        isEncrypted: false,
        isDecrypted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      console.log('Saving note to database...', newNote);
      // Save the new note to database
      const savedNote = await database.addNote(newNote);
      console.log('Note saved:', savedNote);
      
      // Update the notes list
      setNotes(prev => [savedNote, ...prev]);
      
      // Select the new note
      setSelectedNote(savedNote);
      setIsEditing(true);
      console.log('Note created and selected successfully');
    } catch (error) {
      console.error('Failed to create note:', error);
      alert('Failed to create note. Please try again.');
    }
  };

  const handleSelectNote = (note) => {
    // If switching from a decrypted note, re-encrypt it first
    if (selectedNote && selectedNote.isEncrypted && selectedNote.isDecrypted && selectedNote.id !== note.id) {
      // Re-encrypt the previous note (this is a simplified approach)
      // In a real app, you'd want to ask the user for the password again
      const updatedNotes = notes.map(n => 
        n.id === selectedNote.id ? { ...n, isDecrypted: false, content: '' } : n
      );
      setNotes(updatedNotes);
    }
    
    setSelectedNote(note);
    
    // If note is encrypted and not decrypted, show decrypt modal
    if (note.isEncrypted && !note.isDecrypted) {
      setShowDecryptModal(true);
      return;
    }
    
    // Otherwise, load the note content normally
    setCurrentTitle(note.title || '');
    setCurrentContent(note.content || '');
    setCurrentTags(note.tags || []);
    setCurrentSummary(note.summary || '');
    setIsEditing(false);
  };

  const handleSaveNote = async () => {
    if (!selectedNote) return;

    try {
      let noteToSave = {
        ...selectedNote,
        title: currentTitle || 'Untitled Note',
        content: currentContent,
        tags: currentTags,
        summary: currentSummary
      };

      // Note: Encryption is handled separately through the encrypt modal
      // This save function only saves the current content

      if (selectedNote.id) {
        // Update existing note
        const updatedNote = await database.updateNote(selectedNote.id, noteToSave);
        setNotes(prev => prev.map(note => 
          note.id === selectedNote.id ? updatedNote : note
        ));
        setSelectedNote(updatedNote);
      } else {
        // Create new note
        const newNote = await database.addNote(noteToSave);
        setNotes(prev => [newNote, ...prev]);
        setSelectedNote(newNote);
      }

      setIsEditing(false);
      setNotePassword('');
    } catch (error) {
      console.error('Failed to save note:', error);
      alert('Failed to save note. Please try again.');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await database.deleteNote(noteId);
      setNotes(prev => prev.filter(note => note.id !== noteId));
      
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
      alert('Failed to delete note. Please try again.');
    }
  };

  const handleTogglePin = async (noteId) => {
    try {
      const note = notes.find(n => n.id === noteId);
      if (!note) return;

      const updatedNote = await database.updateNote(noteId, { 
        pinned: !note.pinned 
      });
      
      setNotes(prev => prev.map(n => 
        n.id === noteId ? updatedNote : n
      ));
      
      if (selectedNote?.id === noteId) {
        setSelectedNote(updatedNote);
      }
    } catch (error) {
      console.error('Failed to toggle pin:', error);
    }
  };

  const handleEditNote = (note) => {
    setSelectedNote(note);
    setIsEditing(true);
  };

  const handleEncryptNote = async (encryptedContent, password) => {
    if (selectedNote) {
      const encryptedNote = {
        ...selectedNote,
        encryptedContent,
        content: '',
        isEncrypted: true,
        isDecrypted: false
      };
      
      try {
        // Save the encrypted note to database
        await database.updateNote(selectedNote.id, {
          encryptedContent,
          content: '',
          isEncrypted: true,
          isDecrypted: false
        });
        
        // Update the notes list
        const updatedNotes = notes.map(note => 
          note.id === selectedNote.id ? encryptedNote : note
        );
        setNotes(updatedNotes);
        
        setSelectedNote(encryptedNote);
        setCurrentContent('');
      } catch (error) {
        console.error('Failed to save encrypted note:', error);
      }
    }
  };

  const handleDecryptNote = async (decryptedContent) => {
    if (selectedNote) {
      // Just update the current content for display, don't save to database
      // The note should remain encrypted in the database
      setCurrentContent(decryptedContent);
      
      // Update the selected note state temporarily (not saved to database)
      const tempDecryptedNote = {
        ...selectedNote,
        content: decryptedContent,
        isDecrypted: true // Temporary state for this session only
      };
      setSelectedNote(tempDecryptedNote);
      
      // Update the notes list temporarily (not saved to database)
      const updatedNotes = notes.map(note => 
        note.id === selectedNote.id ? tempDecryptedNote : note
      );
      setNotes(updatedNotes);
    }
  };

  // Show error if any
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <h2 className="text-xl font-semibold text-red-600 mb-4">App Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => {
              setError(null);
              window.location.reload();
            }}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Reload App
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner h-12 w-12 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app min-h-screen">
      <div className="flex h-screen">
        {/* Sidebar - Notes List */}
        <div className="w-80 notes-sidebar border-r border-gray-200 flex-shrink-0">
          <NotesList
            notes={notes}
            selectedNote={selectedNote}
            onSelectNote={handleSelectNote}
            onTogglePin={handleTogglePin}
            onDeleteNote={handleDeleteNote}
            onEditNote={handleEditNote}
            onCreateNote={handleCreateNote}
            onAIConfig={() => setShowAIConfig(true)}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col main-content">
          {selectedNote ? (
            <>
              {/* Note Header */}
              <div className="bg-white border-b border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {isEditing ? (
                      <ForceLTRInput
                        type="text"
                        value={currentTitle}
                        onChange={(e) => setCurrentTitle(e.target.value)}
                        placeholder="Enter note title..."
                        className="text-xl font-semibold bg-transparent border-none outline-none w-full focus:bg-gray-50 focus:px-2 focus:py-1 focus:rounded focus:border focus:border-gray-300 transition-all"
                        autoFocus
                      />
                    ) : (
                      <h1 className="text-xl font-semibold text-gray-900">
                        {currentTitle || 'Untitled Note'}
                      </h1>
                    )}
      </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveNote}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <Save size={16} />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        if (selectedNote && selectedNote.isEncrypted && !selectedNote.isDecrypted) {
                          setShowDecryptModal(true);
                        } else {
                          setShowEncryptModal(true);
                        }
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                    >
                      <Lock size={16} />
                      {selectedNote && selectedNote.isEncrypted && !selectedNote.isDecrypted ? 'Decrypt' : 'Encrypt'}
                    </button>
                    {isEditing ? (
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        <Edit3 size={16} />
                        Edit
        </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Note Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto space-y-6">

                  {/* Rich Text Editor */}
                  {selectedNote && (!selectedNote.isEncrypted || selectedNote.isDecrypted) && (
                    <SimpleRichTextEditor
                      content={currentContent}
                      onChange={(newContent) => {
                        console.log('App: Content changed to:', newContent);
                        setCurrentContent(newContent);
                      }}
                      placeholder="Start writing your note..."
                    />
                  )}

                  {/* AI Features */}
                  {selectedNote && (!selectedNote.isEncrypted || selectedNote.isDecrypted) && (
                    <AIFeatures
                      content={currentContent}
                      onTagsUpdate={setCurrentTags}
                      onSummaryUpdate={setCurrentSummary}
                      currentTags={currentTags}
                      currentSummary={currentSummary}
                    />
                  )}

                  {/* Note Encryption (for unencrypted notes) */}
                  {selectedNote && !selectedNote.isEncrypted && (
                    <NoteEncryptionComponent
                      note={selectedNote}
                      onEncrypt={handleEncryptNote}
                      onDecrypt={handleDecryptNote}
                    />
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center empty-state p-12">
                <div className="text-6xl mb-4">📝</div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Welcome to Your Notes App
                </h2>
                <p className="text-gray-600 mb-6">
                  Create your first note to get started with AI-powered note taking
                </p>
                <button
                  onClick={handleCreateNote}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Your First Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* AI Configuration Modal */}
      <AIConfig 
        isOpen={showAIConfig} 
        onClose={() => setShowAIConfig(false)} 
      />
      
      {/* Encrypt Modal */}
      <EncryptModal
        isOpen={showEncryptModal}
        onClose={() => setShowEncryptModal(false)}
        onEncrypt={(password) => {
          try {
            const encryptedContent = NoteEncryption.encrypt(currentContent, password);
            handleEncryptNote(encryptedContent, password);
          } catch (error) {
            alert('Encryption failed: ' + error.message);
          }
        }}
      />
      
      {/* Decrypt Modal */}
      <DecryptModal
        isOpen={showDecryptModal}
        onClose={() => setShowDecryptModal(false)}
        onDecrypt={(password) => {
          try {
            const decryptedContent = NoteEncryption.decrypt(selectedNote.encryptedContent, password);
            handleDecryptNote(decryptedContent);
            setShowDecryptModal(false);
          } catch (error) {
            alert('Invalid password or decryption failed');
          }
        }}
      />
    </div>
  );
}

export default App;
