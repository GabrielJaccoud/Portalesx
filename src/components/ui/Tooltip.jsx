import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

/**
 * Componente de tooltip avançado
 */
export default function Tooltip({
  children,
  content,
  position = 'top',
  delay = 500,
  disabled = false,
  interactive = false,
  maxWidth = 200,
  className = '',
  arrow = true,
  theme = 'dark'
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  // Calcular posição do tooltip
  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current?.getBoundingClientRect() || { width: 0, height: 0 };
    
    let x = 0;
    let y = 0;

    switch (position) {
      case 'top':
        x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        y = triggerRect.top - tooltipRect.height - 8;
        break;
      case 'bottom':
        x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        y = triggerRect.bottom + 8;
        break;
      case 'left':
        x = triggerRect.left - tooltipRect.width - 8;
        y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        break;
      case 'right':
        x = triggerRect.right + 8;
        y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        break;
      default:
        break;
    }

    // Ajustar para não sair da viewport
    const padding = 8;
    x = Math.max(padding, Math.min(x, window.innerWidth - tooltipRect.width - padding));
    y = Math.max(padding, Math.min(y, window.innerHeight - tooltipRect.height - padding));

    setTooltipPosition({ x, y });
  };

  const showTooltip = () => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  useEffect(() => {
    if (isVisible) {
      calculatePosition();
      
      // Recalcular posição quando a janela redimensionar
      const handleResize = () => calculatePosition();
      window.addEventListener('resize', handleResize);
      
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [isVisible, position]);

  const themes = {
    dark: 'bg-gray-900 text-white border-gray-700',
    light: 'bg-white text-gray-900 border-gray-300',
    purple: 'bg-purple-600 text-white border-purple-500'
  };

  const arrowPositions = {
    top: 'bottom-[-6px] left-1/2 transform -translate-x-1/2 border-t-gray-900 border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'top-[-6px] left-1/2 transform -translate-x-1/2 border-b-gray-900 border-l-transparent border-r-transparent border-t-transparent',
    left: 'right-[-6px] top-1/2 transform -translate-y-1/2 border-l-gray-900 border-t-transparent border-b-transparent border-r-transparent',
    right: 'left-[-6px] top-1/2 transform -translate-y-1/2 border-r-gray-900 border-t-transparent border-b-transparent border-l-transparent'
  };

  const tooltipContent = (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.15 }}
          className={`
            fixed z-50 px-3 py-2 text-sm rounded-lg border backdrop-blur-sm shadow-lg
            ${themes[theme]} ${className}
          `}
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y,
            maxWidth: maxWidth
          }}
          onMouseEnter={interactive ? () => setIsVisible(true) : undefined}
          onMouseLeave={interactive ? hideTooltip : undefined}
        >
          {content}
          
          {/* Arrow */}
          {arrow && (
            <div
              className={`absolute w-0 h-0 border-4 ${arrowPositions[position]}`}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className="inline-block"
      >
        {children}
      </div>
      
      {createPortal(tooltipContent, document.body)}
    </>
  );
}

/**
 * Tooltip para botões de ação
 */
export function ActionTooltip({ children, action, shortcut, ...props }) {
  const content = (
    <div className="text-center">
      <div className="font-medium">{action}</div>
      {shortcut && (
        <div className="text-xs text-gray-400 mt-1">
          {shortcut}
        </div>
      )}
    </div>
  );

  return (
    <Tooltip content={content} {...props}>
      {children}
    </Tooltip>
  );
}

/**
 * Tooltip informativo com ícone
 */
export function InfoTooltip({ children, title, description, ...props }) {
  const content = (
    <div className="max-w-xs">
      {title && <div className="font-semibold mb-1">{title}</div>}
      <div className="text-sm text-gray-300">{description}</div>
    </div>
  );

  return (
    <Tooltip content={content} maxWidth={300} {...props}>
      {children}
    </Tooltip>
  );
}

/**
 * Tooltip para status/progresso
 */
export function StatusTooltip({ children, status, progress, details, ...props }) {
  const statusColors = {
    success: 'text-green-400',
    error: 'text-red-400',
    warning: 'text-yellow-400',
    info: 'text-blue-400',
    loading: 'text-purple-400'
  };

  const content = (
    <div className="text-center">
      <div className={`font-medium ${statusColors[status] || 'text-white'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </div>
      
      {progress !== undefined && (
        <div className="mt-2">
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div 
              className="bg-purple-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1">{progress}%</div>
        </div>
      )}
      
      {details && (
        <div className="text-xs text-gray-400 mt-1">{details}</div>
      )}
    </div>
  );

  return (
    <Tooltip content={content} interactive {...props}>
      {children}
    </Tooltip>
  );
}

/**
 * Hook para tooltips programáticos
 */
export function useTooltip() {
  const [tooltips, setTooltips] = useState([]);

  const showTooltip = (id, content, position = { x: 0, y: 0 }, options = {}) => {
    const tooltip = {
      id,
      content,
      position,
      ...options,
      timestamp: Date.now()
    };

    setTooltips(prev => [...prev.filter(t => t.id !== id), tooltip]);

    // Auto-hide após delay
    if (options.autoHide !== false) {
      setTimeout(() => {
        hideTooltip(id);
      }, options.duration || 3000);
    }
  };

  const hideTooltip = (id) => {
    setTooltips(prev => prev.filter(t => t.id !== id));
  };

  const clearTooltips = () => {
    setTooltips([]);
  };

  return {
    tooltips,
    showTooltip,
    hideTooltip,
    clearTooltips
  };
}

/**
 * Container para tooltips programáticos
 */
export function TooltipContainer({ tooltips, onHide }) {
  return createPortal(
    <div className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {tooltips.map((tooltip) => (
          <motion.div
            key={tooltip.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="absolute bg-gray-900 text-white px-3 py-2 text-sm rounded-lg border border-gray-700 backdrop-blur-sm shadow-lg pointer-events-auto"
            style={{
              left: tooltip.position.x,
              top: tooltip.position.y,
              maxWidth: tooltip.maxWidth || 200
            }}
            onClick={() => onHide(tooltip.id)}
          >
            {tooltip.content}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}

/**
 * Tooltip para elementos truncados
 */
export function TruncatedTooltip({ children, text, maxLength = 50, ...props }) {
  const shouldShowTooltip = text && text.length > maxLength;
  const truncatedText = shouldShowTooltip ? `${text.slice(0, maxLength)}...` : text;

  if (!shouldShowTooltip) {
    return <span>{truncatedText}</span>;
  }

  return (
    <Tooltip content={text} {...props}>
      <span className="cursor-help">{truncatedText}</span>
    </Tooltip>
  );
}

