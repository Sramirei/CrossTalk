import React from 'react';

/**
 * Componente Badge reutilizable
 * Variantes: default, success, warning, error
 */
export default function Badge({
  children,
  variant = 'default',
  className = '',
}) {
  const variantClass = variant !== 'default' ? `badge-${variant}` : '';

  return (
    <span className={`badge ${variantClass} ${className}`}>
      {children}
    </span>
  );
}
