import React, { useRef, useEffect, useState } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  Type,
  CheckCircle
} from 'lucide-react';
import { AIService } from '../services/aiService';

const RichTextEditor = ({ 
  content, 
  onChange, 
  onGrammarCheck, 
  onGlossaryTerms,
  placeholder = "Start writing your note..." 
}) => {
  const editorRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const [grammarErrors, setGrammarErrors] = useState([]);
  const [glossaryTerms, setGlossaryTerms] = useState([]);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  useEffect(() => {
    if (content && onGlossaryTerms) {
      const terms = AIService.extractGlossaryTerms(content);
      setGlossaryTerms(terms);
      onGlossaryTerms(terms);
    }
  }, [content, onGlossaryTerms]);

  // Sync content when it changes externally
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);

  // Sync content when it changes externally
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);


  useEffect(() => {
    if (content && onGrammarCheck) {
      const errors = AIService.checkGrammar(content);
      setGrammarErrors(errors);
      onGrammarCheck(errors);
    }
  }, [content, onGrammarCheck]);

  // Sync content when it changes externally
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);

  // Force text direction on mount and continuously
  useEffect(() => {
    const forceLTR = () => {
      if (editorRef.current) {
        editorRef.current.style.direction = 'ltr';
        editorRef.current.style.textAlign = 'left';
        editorRef.current.style.unicodeBidi = 'normal';
        editorRef.current.style.writingMode = 'horizontal-tb';
        editorRef.current.style.textOrientation = 'mixed';
        editorRef.current.setAttribute('dir', 'ltr');
        
        // Force all child elements to LTR
        const allElements = editorRef.current.querySelectorAll('*');
        allElements.forEach(el => {
          el.style.direction = 'ltr';
          el.style.textAlign = 'left';
          el.style.unicodeBidi = 'normal';
          el.style.writingMode = 'horizontal-tb';
          el.style.textOrientation = 'mixed';
          el.setAttribute('dir', 'ltr');
        });
      }
    };
    
    forceLTR();
    const interval = setInterval(forceLTR, 100);
    return () => clearInterval(interval);
  }, []);

  const execCommand = (command, value = null) => {
    console.log('execCommand called with:', command, value);
    
    if (editorRef.current) {
      editorRef.current.focus();
      
      let success = false;
      
      if (command === 'bold') {
        success = document.execCommand('bold', false, null);
        setIsBold(success);
      } else if (command === 'italic') {
        success = document.execCommand('italic', false, null);
        setIsItalic(success);
      } else if (command === 'underline') {
        success = document.execCommand('underline', false, null);
        setIsUnderline(success);
      } else if (command === 'justifyLeft') {
        success = document.execCommand('justifyLeft', false, null);
      } else if (command === 'justifyCenter') {
        success = document.execCommand('justifyCenter', false, null);
      } else if (command === 'justifyRight') {
        success = document.execCommand('justifyRight', false, null);
      } else if (command === 'fontSize') {
        success = document.execCommand('fontSize', false, value);
      }
      
      console.log('Command success:', success);
      
      if (success) {
        handleContentChange();
      }
    }
  };

  const convertMarkdownToHtml = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italic
      .replace(/_(.*?)_/g, '<u>$1</u>') // Underline
      .replace(/\n/g, '<br>'); // Line breaks
  };

  const handleContentChange = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const checkFormattingState = () => {
    if (editorRef.current) {
      setIsBold(document.queryCommandState('bold'));
      setIsItalic(document.queryCommandState('italic'));
      setIsUnderline(document.queryCommandState('underline'));
    }
  };

  const handleKeyDown = (e) => {
    // Handle keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          execCommand('underline');
          break;
        case 'l':
          e.preventDefault();
          execCommand('justifyLeft');
          break;
        case 'e':
          e.preventDefault();
          execCommand('justifyCenter');
          break;
        case 'r':
          e.preventDefault();
          execCommand('justifyRight');
          break;
        default:
          break;
      }
    }
  };

  const ToolbarButton = ({ onClick, isActive, children, title }) => (
    <button
      type="button"
      onClick={onClick}
      className={`p-2 rounded hover:bg-gray-200 transition-colors ${
        isActive ? 'bg-blue-100 text-blue-600' : 'text-gray-600'
      }`}
      title={title}
    >
      {children}
    </button>
  );

  const highlightGlossaryTerms = (html) => {
    let highlightedHtml = html;
    
    glossaryTerms.forEach(({ term, definition }) => {
      const regex = new RegExp(`\\b(${term})\\b`, 'gi');
      highlightedHtml = highlightedHtml.replace(
        regex, 
        `<span class="glossary-term" data-definition="${definition}" title="${definition}">$1</span>`
      );
    });

    return highlightedHtml;
  };

  const highlightGrammarErrors = (html) => {
    let highlightedHtml = html;
    
    grammarErrors.forEach((error) => {
      // This is a simplified approach - in a real implementation,
      // you'd need more sophisticated text positioning
      if (error.type === 'double_space') {
        highlightedHtml = highlightedHtml.replace(/  +/g, '<span class="grammar-error" title="Double space detected"> </span>');
      }
    });

    return highlightedHtml;
  };

  const getDisplayContent = () => {
    if (!content) return '';
    
    let processedContent = highlightGlossaryTerms(content);
    processedContent = highlightGrammarErrors(processedContent);
    
    // Wrap content in a div with explicit LTR direction
    return `<div dir="ltr" style="direction: ltr !important; text-align: left !important; unicode-bidi: normal !important; writing-mode: horizontal-tb !important; text-orientation: mixed !important;">${processedContent}</div>`;
  };

  return (
    <div className="rich-text-editor border border-gray-300 rounded-lg overflow-hidden w-full">
      {/* Toolbar */}
      <div className="toolbar bg-gray-50 border-b border-gray-300 p-2 flex items-center gap-1 flex-wrap">
        <div className="flex items-center gap-1">
          <ToolbarButton
            onClick={() => {
              console.log('Bold button clicked');
              execCommand('bold');
            }}
            isActive={isBold}
            title="Bold (Ctrl+B)"
          >
            <Bold size={16} />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => {
              console.log('Italic button clicked');
              execCommand('italic');
            }}
            isActive={isItalic}
            title="Italic (Ctrl+I)"
          >
            <Italic size={16} />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => {
              console.log('Underline button clicked');
              execCommand('underline');
            }}
            isActive={isUnderline}
            title="Underline (Ctrl+U)"
          >
            <Underline size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-6 bg-gray-300 mx-2" />

        <div className="flex items-center gap-1">
          <ToolbarButton
            onClick={() => execCommand('justifyLeft')}
            title="Align Left (Ctrl+L)"
          >
            <AlignLeft size={16} />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => execCommand('justifyCenter')}
            title="Align Center (Ctrl+E)"
          >
            <AlignCenter size={16} />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => execCommand('justifyRight')}
            title="Align Right (Ctrl+R)"
          >
            <AlignRight size={16} />
          </ToolbarButton>
        </div>

        <div className="w-px h-6 bg-gray-300 mx-2" />

        <div className="flex items-center gap-1">
          <select
            onChange={(e) => execCommand('fontSize', e.target.value)}
            className="px-2 py-1 border border-gray-300 rounded text-sm"
            title="Font Size"
          >
            <option value="">Size</option>
            <option value="1">8px</option>
            <option value="2">10px</option>
            <option value="3">12px</option>
            <option value="4">14px</option>
            <option value="5">18px</option>
            <option value="6">24px</option>
            <option value="7">36px</option>
          </select>
        </div>

        {grammarErrors.length > 0 && (
          <>
            <div className="w-px h-6 bg-gray-300 mx-2" />
            <div className="flex items-center gap-1 text-red-600">
              <CheckCircle size={16} />
              <span className="text-sm">{grammarErrors.length} grammar issue(s)</span>
            </div>
          </>
        )}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={(e) => {
          console.log('Editor onInput triggered:', e.target.innerHTML);
          
          if (onChange) {
            onChange(e.target.innerHTML);
          }
        }}
        className={`editor min-h-[300px] p-4 focus:outline-none resize-none w-full ${
          isFocused ? 'bg-white' : 'bg-gray-50'
        }`}
        onKeyDown={(e) => {
          handleKeyDown(e);
          checkFormattingState();
        }}
        onFocus={() => {
          setIsFocused(true);
          checkFormattingState();
        }}
        onBlur={() => setIsFocused(false)}
        onMouseUp={checkFormattingState}
        onKeyUp={checkFormattingState}
        data-placeholder={placeholder}
        style={{ 
          fontSize: '14px',
          lineHeight: '1.6',
          direction: 'ltr',
          textAlign: 'left',
          unicodeBidi: 'normal',
          writingMode: 'horizontal-tb',
          textOrientation: 'mixed'
        }}
        dir="ltr"
      />

      <style jsx>{`
        .editor:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        
        .editor:focus {
          outline: none;
        }
        
        .editor, .editor * {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
          writing-mode: horizontal-tb !important;
          text-orientation: mixed !important;
        }
        
        .editor[contenteditable="true"] {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
          writing-mode: horizontal-tb !important;
          text-orientation: mixed !important;
        }
        
        .editor[contenteditable="true"] * {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
          writing-mode: horizontal-tb !important;
          text-orientation: mixed !important;
        }
        
        .editor strong {
          font-weight: bold;
        }
        
        .editor em {
          font-style: italic;
        }
        
        .editor u {
          text-decoration: underline;
        }
        
        .glossary-term {
          background-color: #fef3c7;
          border-bottom: 2px solid #f59e0b;
          cursor: help;
          position: relative;
        }
        
        .glossary-term:hover {
          background-color: #fde68a;
        }
        
        .grammar-error {
          background-color: #fecaca;
          border-bottom: 2px solid #ef4444;
          position: relative;
        }
        
        .grammar-error:hover {
          background-color: #fca5a5;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;
