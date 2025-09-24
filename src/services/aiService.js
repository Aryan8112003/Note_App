import { GoogleGenerativeAI } from '@google/generative-ai';

// Gemini AI service for real AI analysis
export class AIService {
  static genAI = null;
  static model = null;
  static apiKey = null;

  static initialize(apiKey) {
    if (!apiKey) {
      console.warn('Gemini API key not provided. Using mock responses.');
      return false;
    }
    
    try {
      this.apiKey = apiKey;
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      console.log('Gemini AI initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Gemini AI:', error);
      return false;
    }
  }

  static async generateSummary(content) {
    if (!this.model || !content.trim()) {
      return this.getMockSummary(content);
    }

    try {
      const prompt = `Please provide a concise 1-2 sentence summary of the following text. Focus on the main points and key information:\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating summary:', error);
      return this.getMockSummary(content);
    }
  }

  static async suggestTags(content) {
    if (!this.model || !content.trim()) {
      return this.getMockTags(content);
    }

    try {
      const prompt = `Analyze the following text and suggest 3-5 relevant tags (single words or short phrases). Return only the tags separated by commas, no other text:\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const tags = response.text().trim().split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
      return tags.slice(0, 5);
    } catch (error) {
      console.error('Error generating tags:', error);
      return this.getMockTags(content);
    }
  }

  static async extractGlossaryTerms(content) {
    if (!this.model || !content.trim()) {
      return this.getMockGlossaryTerms(content);
    }

    try {
      const prompt = `Identify 3-5 key terms or concepts in the following text that might need definition. For each term, provide a brief definition. Format as: Term: Definition\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      
      const terms = [];
      const lines = text.split('\n').filter(line => line.trim());
      
      lines.forEach(line => {
        const match = line.match(/^(.+?):\s*(.+)$/);
        if (match) {
          terms.push({
            term: match[1].trim(),
            definition: match[2].trim(),
            positions: this.findTermPositions(content, match[1].trim())
          });
        }
      });
      
      return terms.slice(0, 5);
    } catch (error) {
      console.error('Error extracting glossary terms:', error);
      return this.getMockGlossaryTerms(content);
    }
  }

  static async checkGrammar(content) {
    if (!this.model || !content.trim()) {
      return this.getMockGrammarErrors(content);
    }

    try {
      const prompt = `Check the following text for grammar, spelling, and punctuation errors. For each error found, provide the error type, the problematic text, and a suggestion for correction. Format as: Error Type: [type], Text: [text], Suggestion: [suggestion]\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      
      const errors = [];
      const lines = text.split('\n').filter(line => line.trim());
      
      lines.forEach((line, index) => {
        const typeMatch = line.match(/Error Type:\s*(.+?),/);
        const textMatch = line.match(/Text:\s*(.+?),/);
        const suggestionMatch = line.match(/Suggestion:\s*(.+)$/);
        
        if (typeMatch && textMatch && suggestionMatch) {
          errors.push({
            type: typeMatch[1].trim().toLowerCase(),
            message: `${typeMatch[1].trim()} error`,
            suggestion: suggestionMatch[1].trim(),
            position: index * 50,
            length: textMatch[1].trim().length
          });
        }
      });
      
      return errors.slice(0, 10);
    } catch (error) {
      console.error('Error checking grammar:', error);
      return this.getMockGrammarErrors(content);
    }
  }

  // Find all positions of a term in text
  static findTermPositions(text, term) {
    const positions = [];
    const regex = new RegExp(`\\b${term}\\b`, 'gi');
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      positions.push({
        start: match.index,
        end: match.index + match[0].length
      });
    }
    
    return positions;
  }

  // Fallback mock methods
  static getMockSummary(content) {
    const words = content.split(' ').length;
    if (words < 10) {
      return "Content too short for meaningful summary.";
    }
    
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const summary = sentences.slice(0, 2).join('. ').trim();
    return summary + (sentences.length > 2 ? '...' : '');
  }

  static getMockTags(content) {
    const words = content.toLowerCase().split(/\s+/);
    const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'a', 'an'];
    
    const meaningfulWords = words.filter(word => 
      word.length > 3 && 
      !commonWords.includes(word) && 
      /^[a-zA-Z]+$/.test(word)
    );
    
    const wordCounts = {};
    meaningfulWords.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });
    
    const sortedWords = Object.entries(wordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);
    
    return sortedWords.length > 0 ? sortedWords : ['untitled', 'notes', 'content'];
  }

  static getMockGlossaryTerms(content) {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const terms = [];
    
    sentences.forEach(sentence => {
      const words = sentence.trim().split(/\s+/);
      words.forEach(word => {
        if (word.length > 8 && /^[A-Z]/.test(word) && Math.random() > 0.7) {
          terms.push({
            term: word,
            definition: `Definition of ${word.toLowerCase()}`,
            positions: this.findTermPositions(content, word)
          });
        }
      });
    });
    
    return terms.slice(0, 3);
  }

  static getMockGrammarErrors(content) {
    console.log('Checking grammar for content:', content);
    const errors = [];
    
    // Common misspellings and their corrections
    const commonErrors = {
      'teh': 'the',
      'adn': 'and',
      'recieve': 'receive',
      'recieved': 'received',
      'recieving': 'receiving',
      'seperate': 'separate',
      'seperated': 'separated',
      'seperating': 'separating',
      'occured': 'occurred',
      'occuring': 'occurring',
      'definately': 'definitely',
      'definately': 'definitely',
      'accomodate': 'accommodate',
      'accomodation': 'accommodation',
      'begining': 'beginning',
      'begining': 'beginning',
      'beleive': 'believe',
      'beleived': 'believed',
      'beleiving': 'believing',
      'calender': 'calendar',
      'cemetary': 'cemetery',
      'concious': 'conscious',
      'conciousness': 'consciousness',
      'embarass': 'embarrass',
      'embarassing': 'embarrassing',
      'existance': 'existence',
      'exsist': 'exist',
      'exsisted': 'existed',
      'exsisting': 'existing',
      'farenheit': 'fahrenheit',
      'febuary': 'february',
      'goverment': 'government',
      'independant': 'independent',
      'independance': 'independence',
      'maintainance': 'maintenance',
      'neccessary': 'necessary',
      'occassion': 'occasion',
      'occassional': 'occasional',
      'occassionally': 'occasionally',
      'occured': 'occurred',
      'occuring': 'occurring',
      'publically': 'publicly',
      'recieve': 'receive',
      'recieved': 'received',
      'recieving': 'receiving',
      'seperate': 'separate',
      'seperated': 'separated',
      'seperating': 'separating',
      'seperation': 'separation',
      'succesful': 'successful',
      'succesfully': 'successfully',
      'thier': 'their',
      'untill': 'until',
      'usefull': 'useful',
      'usefullness': 'usefulness',
      'writting': 'writing',
      'writen': 'written',
      'writting': 'writing'
    };
    
    // Check for common misspellings
    Object.keys(commonErrors).forEach(misspelling => {
      const regex = new RegExp(`\\b${misspelling}\\b`, 'gi');
      let match;
      while ((match = regex.exec(content)) !== null) {
        errors.push({
          type: 'spelling',
          message: `"${misspelling}" should be "${commonErrors[misspelling]}"`,
          suggestion: commonErrors[misspelling],
          position: match.index,
          length: misspelling.length
        });
      }
    });
    
    // Check for basic grammar issues
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    sentences.forEach((sentence, index) => {
      // Check for missing punctuation at end of sentences
      if (sentence.trim().length > 10 && !content.match(new RegExp(sentence.trim() + '[.!?]'))) {
        errors.push({
          type: 'punctuation',
          message: 'Sentence may be missing ending punctuation',
          suggestion: 'Add a period, exclamation mark, or question mark',
          position: content.indexOf(sentence.trim()) + sentence.trim().length,
          length: 1
        });
      }
      
      // Check for very long sentences without commas
      if (sentence.length > 100 && !sentence.includes(',')) {
        errors.push({
          type: 'punctuation',
          message: 'Very long sentence - consider adding commas',
          suggestion: 'Break into shorter sentences or add commas',
          position: content.indexOf(sentence.trim()) + 50,
          length: 10
        });
      }
    });
    
    console.log('Found grammar errors:', errors);
    return errors;
  }
}