import React from 'react';

export const Badge = ({ 
  className = '', 
  variant = 'default', 
  children, 
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2';
  
  const variants = {
    default: 'bg-blue-600 text-white border-transparent',
    secondary: 'bg-gray-100 text-gray-900 border-transparent',
    destructive: 'bg-red-600 text-white border-transparent',
    outline: 'text-gray-900 border-gray-300'
  };

  return (
    <div className={`${baseClasses} ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
