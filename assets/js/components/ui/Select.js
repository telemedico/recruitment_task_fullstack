import React, { useState } from 'react';

export const Select = ({ children, value, onValueChange, ...props }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedOption = React.Children.toArray(children).find(child => 
    child.props.value === value
  );
  
  return (
    <div className="relative">
      <button
        type="button"
        className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => setIsOpen(!isOpen)}
        {...props}
      >
        <span>{selectedOption ? selectedOption.props.children : 'Wybierz opcję...'}</span>
        <svg
          className="h-4 w-4 opacity-50"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-gray-300 bg-white shadow-lg">
          <SelectContent value={value} onValueChange={onValueChange} setIsOpen={setIsOpen}>
            {children}
          </SelectContent>
        </div>
      )}
    </div>
  );
};

export const SelectContent = ({ children, value, onValueChange, setIsOpen }) => (
  <div className="max-h-60 overflow-auto p-1">
    {React.Children.map(children, child =>
      React.cloneElement(child, { value, onValueChange, setIsOpen })
    )}
  </div>
);

export const SelectItem = ({ value: itemValue, children, value, onValueChange, setIsOpen }) => (
  <div
    className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100"
    onClick={() => {
      if (onValueChange) {
        onValueChange(itemValue);
      }
      if (setIsOpen) {
        setIsOpen(false);
      }
    }}
  >
    {children}
  </div>
);
