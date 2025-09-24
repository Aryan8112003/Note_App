import React, { useState } from 'react';
import { Sparkles, Tag, FileText, CheckCircle, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { AIService } from '../services/aiService';

const AIFeatures = ({ 
  content, 
  onTagsUpdate, 
  onSummaryUpdate,
  currentTags = [],
  currentSummary = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [summary, setSummary] = useState(currentSummary);
  const [grammarErrors, setGrammarErrors] = useState([]);
  const [showWritingSuggestions, setShowWritingSuggestions] = useState(false);

  const generateAIFeatures = async () => {
    console.log('Generate AI Features clicked, content:', content);
    if (!content || content.trim().length === 0) {
      console.log('No content to process');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Generate summary
      const newSummary = await AIService.generateSummary(content);
      setSummary(newSummary);
      onSummaryUpdate(newSummary);
      
      // Generate tag suggestions
      const tags = await AIService.suggestTags(content);
      setSuggestedTags(tags);
      
      // Check grammar
      console.log('Calling grammar check...');
      const errors = await AIService.checkGrammar(content);
      console.log('Grammar check result:', errors);
      setGrammarErrors(errors);
      
    } catch (error) {
      console.error('Error generating AI features:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addTag = (tag) => {
    if (!currentTags.includes(tag)) {
      onTagsUpdate([...currentTags, tag]);
    }
  };

  const removeTag = (tagToRemove) => {
    onTagsUpdate(currentTags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="ai-features bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={20} className="text-purple-600" />
        <h3 className="font-semibold text-gray-900">AI Features</h3>
        <button
          onClick={generateAIFeatures}
          disabled={isLoading || !content}
          className="ml-auto px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {/* Summary */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText size={16} className="text-blue-600" />
          <span className="text-sm font-medium text-gray-700">Summary</span>
        </div>
        {summary ? (
          <p className="text-sm text-gray-600 bg-white p-3 rounded border">
            {summary}
          </p>
        ) : (
          <p className="text-sm text-gray-400 italic">
            Click "Generate" to create a summary
          </p>
        )}
      </div>

      {/* Tag Suggestions */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Tag size={16} className="text-green-600" />
          <span className="text-sm font-medium text-gray-700">Tag Suggestions</span>
        </div>
        
        {suggestedTags.length > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag, index) => (
                <button
                  key={index}
                  onClick={() => addTag(tag)}
                  className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full hover:bg-green-200 transition-colors"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">
            Click "Generate" to get tag suggestions
          </p>
        )}
      </div>

      {/* Current Tags */}
      {currentTags.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Tag size={16} className="text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Current Tags</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentTags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full flex items-center gap-1"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Grammar Check */}
      <div>
        <div 
          className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
          onClick={() => setShowWritingSuggestions(!showWritingSuggestions)}
        >
          {showWritingSuggestions ? (
            <ChevronDown size={16} className="text-gray-600" />
          ) : (
            <ChevronRight size={16} className="text-gray-600" />
          )}
          <CheckCircle size={16} className="text-orange-600" />
          <span className="text-sm font-medium text-gray-700">Writing Assistant</span>
          {grammarErrors.length > 0 && (
            <span className="ml-auto text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
              {grammarErrors.length} issue{grammarErrors.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        {showWritingSuggestions && (
          <div className="ml-6">
            {grammarErrors.length > 0 ? (
              <div className="space-y-2">
                {grammarErrors.map((error, index) => (
                  <div
                    key={index}
                    className="p-3 bg-white border border-gray-200 rounded-lg shadow-sm"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                        {error.type}
                      </span>
                    </div>
                    <div className="text-sm text-gray-800 mb-2">
                      {error.message}
                    </div>
                    <div className="border-l-4 border-purple-400 pl-3">
                      <div className="text-sm font-medium text-purple-800 mb-1">Suggestion:</div>
                      <div className="text-sm text-gray-700">{error.suggestion}</div>
                      <div className="text-sm font-medium text-purple-800 mt-2 mb-1">Why:</div>
                      <div className="text-sm text-gray-700">
                        {error.type === 'spelling' 
                          ? 'The sequence of letters appears nonsensical and is likely a typing error or gibberish.'
                          : 'This helps improve readability and clarity of your writing.'
                        }
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">
                {content ? 'No writing issues found' : 'Click "Generate" to check writing'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIFeatures;
