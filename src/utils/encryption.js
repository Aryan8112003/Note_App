import CryptoJS from 'crypto-js';

// Encryption utility for password-protected notes
export class NoteEncryption {
  static encrypt(text, password) {
    try {
      const encrypted = CryptoJS.AES.encrypt(text, password).toString();
      return encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt note');
    }
  }

  static decrypt(encryptedText, password) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedText, password);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      
      if (!decrypted) {
        throw new Error('Invalid password or corrupted data');
      }
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt note. Please check your password.');
    }
  }

  static generateSalt() {
    return CryptoJS.lib.WordArray.random(128/8).toString();
  }

  static hashPassword(password, salt) {
    return CryptoJS.PBKDF2(password, salt, {
      keySize: 256/32,
      iterations: 1000
    }).toString();
  }
}
