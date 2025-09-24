import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Eye, EyeOff, Key } from 'lucide-react';
import { NoteEncryption } from '../utils/encryption';

const NoteEncryptionComponent = ({ 
  note, 
  onEncrypt, 
  onDecrypt, 
  onPasswordChange 
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState('');
  const [showEncryptionOptions, setShowEncryptionOptions] = useState(false);

  // Reset password fields when note changes
  useEffect(() => {
    setPassword('');
    setConfirmPassword('');
    setError('');
    setShowEncryptionOptions(false);
  }, [note.id]);

  const handleEncrypt = () => {
    if (!password) {
      setError('Please enter a password');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 4) {
      setError('Password must be at least 4 characters long');
      return;
    }

    try {
      console.log('Encrypting content:', note.content);
      console.log('With password:', password);
      const encryptedContent = NoteEncryption.encrypt(note.content, password);
      console.log('Encrypted content:', encryptedContent);
      onEncrypt(encryptedContent, password);
      setPassword('');
      setConfirmPassword('');
      setError('');
    } catch (err) {
      console.error('Encryption failed:', err);
      setError('Failed to encrypt note: ' + err.message);
    }
  };

  const handleDecrypt = async () => {
    if (!password) {
      setError('Please enter the password');
      return;
    }

    setIsDecrypting(true);
    setError('');

    try {
      console.log('Attempting to decrypt with password:', password);
      console.log('Note object:', note);
      console.log('Encrypted content:', note.encryptedContent);
      console.log('Encrypted content type:', typeof note.encryptedContent);
      console.log('Encrypted content length:', note.encryptedContent?.length);
      
      if (!note.encryptedContent) {
        throw new Error('No encrypted content found in note');
      }
      
      const decryptedContent = NoteEncryption.decrypt(note.encryptedContent, password);
      console.log('Decryption successful, content:', decryptedContent);
      onDecrypt(decryptedContent);
      setPassword('');
      setError('');
    } catch (err) {
      console.error('Decryption failed:', err);
      setError('Failed to decrypt note: ' + err.message);
    } finally {
      setIsDecrypting(false);
    }
  };

  const handlePasswordChange = (newPassword) => {
    setPassword(newPassword);
    onPasswordChange(newPassword);
  };

  if (note.isEncrypted && !note.isDecrypted) {
    // Show decryption form
    return (
      <div className="note-encryption bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Lock size={20} className="text-yellow-600" />
          <h3 className="font-semibold text-yellow-800">Encrypted Note</h3>
        </div>
        
        <p className="text-sm text-yellow-700 mb-4">
          This note is password protected. Enter the password to view its contents.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleDecrypt()}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            onClick={handleDecrypt}
            disabled={isDecrypting || !password}
            className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Unlock size={16} />
            {isDecrypting ? 'Decrypting...' : 'Decrypt Note'}
          </button>
        </div>
      </div>
    );
  }

  if (note.isEncrypted && note.isDecrypted) {
    // Show encryption status for decrypted note
    return (
      <div className="note-encryption bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Unlock size={20} className="text-green-600" />
          <h3 className="font-semibold text-green-800">Note Decrypted</h3>
        </div>
        <p className="text-sm text-green-700">
          This note is currently decrypted and can be edited. Changes will be re-encrypted when you save.
        </p>
      </div>
    );
  }

  // Show lock icon for unencrypted note - click to reveal encryption options
  return (
    <div className="note-encryption">
      {!showEncryptionOptions ? (
        // Show lock icon button
        <div className="flex items-center justify-center p-4">
          <button
            onClick={() => setShowEncryptionOptions(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-600 hover:text-gray-800"
            title="Click to encrypt this note"
          >
            <Lock size={20} />
            <span className="text-sm font-medium">Encrypt Note</span>
          </button>
        </div>
      ) : (
        // Show encryption form
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Key size={20} className="text-blue-600" />
              <h3 className="font-semibold text-blue-800">Encrypt Note</h3>
            </div>
            <button
              onClick={() => setShowEncryptionOptions(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="Close encryption options"
            >
              ×
            </button>
          </div>
          
          <p className="text-sm text-blue-700 mb-4">
            Protect this note with a password. Once encrypted, the note will require a password to view.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleEncrypt}
                disabled={!password || !confirmPassword}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <Lock size={16} />
                Encrypt Note
              </button>
              <button
                onClick={() => setShowEncryptionOptions(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteEncryptionComponent;
