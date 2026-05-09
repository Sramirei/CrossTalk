import React, { useRef, useState } from 'react';
import './ButtonPremium.css';

/**
 * Button Premium con Motion Design
 * - Efecto magnético (sigue cursor en hover)
 * - Animaciones suaves GSAP-ready
 * - Estados: Default, Hover, Active, Disabled
 */
export default function ButtonPremium({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  magnetic = true,
  onClick,
  className = '',
  ...props
}) {
  const buttonRef = useRef(null);
  const innerRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!magnetic || disabled || !buttonRef.current) return;

    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Magnetic effect: sigue cursor en rango limitado
    const distance = Math.sqrt(x * x + y * y);
    const maxDistance = 60;

    if (distance < maxDistance) {
      setPosition({
        x: (x / maxDistance) * 15,
        y: (y / maxDistance) * 15,
      });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  const baseClass = `btn-premium btn-${variant} btn-${size}`;
  const classes = [
    baseClass,
    disabled && 'btn-disabled',
    loading && 'btn-loading',
    fullWidth && 'btn-full',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={buttonRef}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <span
        ref={innerRef}
        className="btn-inner"
        style={
          magnetic
            ? {
                transform: `translate(${position.x}px, ${position.y}px)`,
                transition: 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              }
            : {}
        }
      >
        {loading && <span className="btn-loader">⟳</span>}
        {children}
      </span>
    </button>
  );
}
