import React, { forwardRef } from 'react';

/**
 * Componente Input reutilizable
 * Tipos: text, email, password, search, number, etc.
 */
const Input = forwardRef(({
  type = 'text',
  placeholder = '',
  disabled = false,
  error = false,
  className = '',
  ...props
}, ref) => {
  const classes = [
    'input-field',
    error ? 'border-error' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className="input-wrapper">
      <input
        ref={ref}
        type={type}
        className={classes}
        placeholder={placeholder}
        disabled={disabled}
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
