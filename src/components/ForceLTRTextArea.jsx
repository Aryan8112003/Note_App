import React, { useRef, useEffect } from 'react';

const ForceLTRTextArea = ({ value, onChange, placeholder, className, style, ...props }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      // Force LTR at the DOM level
      textareaRef.current.style.direction = 'ltr';
      textareaRef.current.style.textAlign = 'left';
      textareaRef.current.style.unicodeBidi = 'normal';
      textareaRef.current.style.writingMode = 'horizontal-tb';
      textareaRef.current.style.textOrientation = 'mixed';
      
      // Set the dir attribute
      textareaRef.current.setAttribute('dir', 'ltr');
    }
  }, []);

  const handleInput = (e) => {
    // Force LTR on every input
    if (textareaRef.current) {
      textareaRef.current.style.direction = 'ltr';
      textareaRef.current.style.textAlign = 'left';
      textareaRef.current.style.unicodeBidi = 'normal';
      textareaRef.current.style.writingMode = 'horizontal-tb';
      textareaRef.current.style.textOrientation = 'mixed';
    }
    
    if (onChange) {
      onChange(e);
    }
  };

  const handleKeyDown = (e) => {
    // Force LTR on every key press
    if (textareaRef.current) {
      textareaRef.current.style.direction = 'ltr';
      textareaRef.current.style.textAlign = 'left';
      textareaRef.current.style.unicodeBidi = 'normal';
      textareaRef.current.style.writingMode = 'horizontal-tb';
      textareaRef.current.style.textOrientation = 'mixed';
    }
  };

  const handleKeyUp = (e) => {
    // Force LTR on every key release
    if (textareaRef.current) {
      textareaRef.current.style.direction = 'ltr';
      textareaRef.current.style.textAlign = 'left';
      textareaRef.current.style.unicodeBidi = 'normal';
      textareaRef.current.style.writingMode = 'horizontal-tb';
      textareaRef.current.style.textOrientation = 'mixed';
    }
  };

  const handleFocus = (e) => {
    // Force LTR on focus
    if (textareaRef.current) {
      textareaRef.current.style.direction = 'ltr';
      textareaRef.current.style.textAlign = 'left';
      textareaRef.current.style.unicodeBidi = 'normal';
      textareaRef.current.style.writingMode = 'horizontal-tb';
      textareaRef.current.style.textOrientation = 'mixed';
    }
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleInput}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onFocus={handleFocus}
      placeholder={placeholder}
      className={className}
      style={{
        direction: 'ltr',
        textAlign: 'left',
        unicodeBidi: 'normal',
        writingMode: 'horizontal-tb',
        textOrientation: 'mixed',
        ...style
      }}
      dir="ltr"
      {...props}
    />
  );
};

export default ForceLTRTextArea;
