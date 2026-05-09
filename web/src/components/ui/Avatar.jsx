import React from 'react';

/**
 * Componente Avatar reutilizable
 * Muestra iniciales de un nombre con fondo de color
 */
export default function Avatar({
  name = '?',
  size = 'md',
  className = '',
  bgColor = null,
}) {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-20 h-20 text-xl',
  };

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase();

  // Colores automáticos basados en el nombre (determinístico)
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-orange-500',
    'bg-red-500',
    'bg-cyan-500',
    'bg-indigo-500',
  ];

  const hashColor = initials
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;

  const finalColor = bgColor || colors[hashColor];

  return (
    <div
      className={`
        ${sizeClasses[size]}
        rounded-full
        flex items-center justify-center
        font-semibold text-white
        ${finalColor}
        ${className}
      `}
      title={name}
    >
      {initials}
    </div>
  );
}
