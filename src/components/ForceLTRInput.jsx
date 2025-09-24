import React, { useRef, useEffect } from 'react';

const ForceLTRInput = ({ value, onChange, placeholder, className, style, ...props }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      // Force LTR at the DOM level
      inputRef.current.style.direction = 'ltr';
      inputRef.current.style.textAlign = 'left';
      inputRef.current.style.unicodeBidi = 'normal';
      inputRef.current.style.writingMode = 'horizontal-tb';
      inputRef.current.style.textOrientation = 'mixed';
      
      // Set the dir attribute
      inputRef.current.setAttribute('dir', 'ltr');
      
      // Force LTR on all child elements
      const allElements = inputRef.current.querySelectorAll('*');
      allElements.forEach(el => {
        el.style.direction = 'ltr';
        el.style.textAlign = 'left';
        el.style.unicodeBidi = 'normal';
        el.style.writingMode = 'horizontal-tb';
        el.style.textOrientation = 'mixed';
        el.setAttribute('dir', 'ltr');
      });
    }
  }, []);

  const handleInput = (e) => {
    // Force LTR on every input
    if (inputRef.current) {
      inputRef.current.style.direction = 'ltr';
      inputRef.current.style.textAlign = 'left';
      inputRef.current.style.unicodeBidi = 'normal';
      inputRef.current.style.writingMode = 'horizontal-tb';
      inputRef.current.style.textOrientation = 'mixed';
    }
    
    if (onChange) {
      onChange(e);
    }
  };

  const handleKeyDown = (e) => {
    // Force LTR on every key press
    if (inputRef.current) {
      inputRef.current.style.direction = 'ltr';
      inputRef.current.style.textAlign = 'left';
      inputRef.current.style.unicodeBidi = 'normal';
      inputRef.current.style.writingMode = 'horizontal-tb';
      inputRef.current.style.textOrientation = 'mixed';
    }
  };

  const handleKeyUp = (e) => {
    // Force LTR on every key release
    if (inputRef.current) {
      inputRef.current.style.direction = 'ltr';
      inputRef.current.style.textAlign = 'left';
      inputRef.current.style.unicodeBidi = 'normal';
      inputRef.current.style.writingMode = 'horizontal-tb';
      inputRef.current.style.textOrientation = 'mixed';
    }
  };

  const handleFocus = (e) => {
    // Force LTR on focus
    if (inputRef.current) {
      inputRef.current.style.direction = 'ltr';
      inputRef.current.style.textAlign = 'left';
      inputRef.current.style.unicodeBidi = 'normal';
      inputRef.current.style.writingMode = 'horizontal-tb';
      inputRef.current.style.textOrientation = 'mixed';
    }
  };

  return (
    <input
      ref={inputRef}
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

export default ForceLTRInput;
