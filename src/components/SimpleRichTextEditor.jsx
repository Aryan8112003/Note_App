import React, { useRef, useEffect, useState } from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignCenter } from 'lucide-react';

const SimpleRichTextEditor = ({ 
  content, 
  onChange, 
  placeholder = "Start writing your note..." 
}) => {
  const editorRef = useRef(null);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isAlignLeft, setIsAlignLeft] = useState(false);
  const [isAlignCenter, setIsAlignCenter] = useState(false);

  // Set initial content
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content || '';
    }
  }, [content]);

  const execCommand = (command) => {
    if (editorRef.current) {
      editorRef.current.focus();
      
      if (command === 'justifyLeft' || command === 'justifyCenter') {
        // Handle alignment separately
        if (command === 'justifyLeft') {
          // Force left alignment with multiple methods
          editorRef.current.style.textAlign = 'left';
          editorRef.current.style.setProperty('text-align', 'left', 'important');
          editorRef.current.setAttribute('style', editorRef.current.getAttribute('style') + '; text-align: left !important;');
          console.log('Align left applied with multiple methods');
          setIsAlignLeft(true);
          setIsAlignCenter(false);
        } else if (command === 'justifyCenter') {
          // Force center alignment with multiple methods
          editorRef.current.style.textAlign = 'center';
          editorRef.current.style.setProperty('text-align', 'center', 'important');
          editorRef.current.setAttribute('style', editorRef.current.getAttribute('style') + '; text-align: center !important;');
          console.log('Align center applied with multiple methods');
          setIsAlignLeft(false);
          setIsAlignCenter(true);
        }
      } else {
        // Handle other commands normally
        const success = document.execCommand(command, false, null);
        console.log(`${command} command executed:`, success);
        
        // Update button states
        if (command === 'bold') {
          setIsBold(document.queryCommandState('bold'));
        } else if (command === 'italic') {
          const italicState = document.queryCommandState('italic');
          console.log('Italic state after command:', italicState);
          setIsItalic(italicState);
        } else if (command === 'underline') {
          setIsUnderline(document.queryCommandState('underline'));
        }
      }
      
      // Trigger onChange
      if (onChange) {
        onChange(editorRef.current.innerHTML);
      }
    }
  };

  const handleInput = () => {
    if (onChange && editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const checkAlignmentState = () => {
    if (editorRef.current) {
      const textAlign = editorRef.current.style.textAlign;
      
      setIsAlignLeft(textAlign === 'left');
      setIsAlignCenter(textAlign === 'center');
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

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden w-full">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex items-center gap-1">
        <ToolbarButton
          onClick={() => execCommand('bold')}
          isActive={isBold}
          title="Bold (Ctrl+B)"
        >
          <Bold size={16} />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => execCommand('italic')}
          isActive={isItalic}
          title="Italic (Ctrl+I)"
        >
          <Italic size={16} />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => execCommand('underline')}
          isActive={isUnderline}
          title="Underline (Ctrl+U)"
        >
          <Underline size={16} />
        </ToolbarButton>
        
        <div className="w-px h-6 bg-gray-300 mx-2" />
        
        <ToolbarButton
          onClick={() => execCommand('justifyLeft')}
          isActive={isAlignLeft}
          title="Align Left"
        >
          <AlignLeft size={16} />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => execCommand('justifyCenter')}
          isActive={isAlignCenter}
          title="Align Center"
        >
          <AlignCenter size={16} />
        </ToolbarButton>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onFocus={checkAlignmentState}
        onKeyUp={checkAlignmentState}
        onMouseUp={checkAlignmentState}
        className="min-h-[300px] p-4 focus:outline-none w-full"
        style={{ 
          fontSize: '14px',
          lineHeight: '1.6',
          direction: 'ltr'
        }}
        dir="ltr"
        data-placeholder={placeholder}
      />

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

export default SimpleRichTextEditor;
