import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  Info, 
  X,
  Loader2,
  Zap,
  Heart,
  Star
} from 'lucide-react';

/**
 * Sistema de notificações toast
 */
export function Toast({ 
  type = 'info', 
  title, 
  message, 
  duration = 5000, 
  onClose,
  action,
  persistent = false 
}) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!persistent && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Aguardar animação
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, persistent, onClose]);

  const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
    loading: Loader2
  };

  const colors = {
    success: 'from-green-500 to-emerald-500',
    error: 'from-red-500 to-rose-500',
    warning: 'from-yellow-500 to-orange-500',
    info: 'from-blue-500 to-cyan-500',
    loading: 'from-purple-500 to-blue-500'
  };

  const Icon = icons[type];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-xl p-4 shadow-2xl max-w-md"
        >
          <div className="flex items-start space-x-3">
            {/* Icon */}
            <div className={`p-2 rounded-full bg-gradient-to-r ${colors[type]}`}>
              <Icon 
                size={20} 
                className={`text-white ${type === 'loading' ? 'animate-spin' : ''}`} 
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {title && (
                <h4 className="text-white font-semibold text-sm mb-1">
                  {title}
                </h4>
              )}
              {message && (
                <p className="text-gray-300 text-sm leading-relaxed">
                  {message}
                </p>
              )}
              
              {/* Action button */}
              {action && (
                <button
                  onClick={action.onClick}
                  className="mt-2 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                  {action.label}
                </button>
              )}
            </div>

            {/* Close button */}
            {!persistent && (
              <button
                onClick={() => {
                  setIsVisible(false);
                  setTimeout(onClose, 300);
                }}
                className="text-gray-400 hover:text-white transition-colors p-1"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Progress bar for timed toasts */}
          {!persistent && duration > 0 && (
            <motion.div
              className={`mt-3 h-1 bg-gradient-to-r ${colors[type]} rounded-full`}
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: duration / 1000, ease: 'linear' }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Container de toasts
 */
export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={() => onRemove(toast.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Hook para gerenciar toasts
 */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { ...toast, id }]);
    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const clearToasts = () => {
    setToasts([]);
  };

  // Métodos de conveniência
  const success = (title, message, options = {}) => 
    addToast({ type: 'success', title, message, ...options });

  const error = (title, message, options = {}) => 
    addToast({ type: 'error', title, message, ...options });

  const warning = (title, message, options = {}) => 
    addToast({ type: 'warning', title, message, ...options });

  const info = (title, message, options = {}) => 
    addToast({ type: 'info', title, message, ...options });

  const loading = (title, message, options = {}) => 
    addToast({ type: 'loading', title, message, persistent: true, ...options });

  return {
    toasts,
    addToast,
    removeToast,
    clearToasts,
    success,
    error,
    warning,
    info,
    loading
  };
}

/**
 * Componente de progresso circular
 */
export function CircularProgress({ 
  progress = 0, 
  size = 'md', 
  color = 'purple',
  showPercentage = true,
  className = '' 
}) {
  const sizes = {
    sm: { width: 40, stroke: 3 },
    md: { width: 60, stroke: 4 },
    lg: { width: 80, stroke: 5 },
    xl: { width: 120, stroke: 6 }
  };

  const colors = {
    purple: 'stroke-purple-500',
    blue: 'stroke-blue-500',
    green: 'stroke-green-500',
    red: 'stroke-red-500',
    yellow: 'stroke-yellow-500'
  };

  const { width, stroke } = sizes[size];
  const radius = (width - stroke * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={width} height={width} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={stroke}
          fill="none"
          className="text-gray-700"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          className={colors[color]}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset
          }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </svg>
      
      {/* Percentage text */}
      {showPercentage && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-semibold text-sm">
            {Math.round(progress)}%
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Componente de barra de progresso linear
 */
export function LinearProgress({ 
  progress = 0, 
  color = 'purple',
  height = 'md',
  showPercentage = false,
  animated = true,
  className = '' 
}) {
  const colors = {
    purple: 'bg-gradient-to-r from-purple-500 to-blue-500',
    blue: 'bg-gradient-to-r from-blue-500 to-cyan-500',
    green: 'bg-gradient-to-r from-green-500 to-emerald-500',
    red: 'bg-gradient-to-r from-red-500 to-rose-500',
    yellow: 'bg-gradient-to-r from-yellow-500 to-orange-500'
  };

  const heights = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
    xl: 'h-4'
  };

  return (
    <div className={`w-full ${className}`}>
      <div className={`bg-gray-700 rounded-full overflow-hidden ${heights[height]}`}>
        <motion.div
          className={`h-full ${colors[color]} ${animated ? 'relative overflow-hidden' : ''}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {/* Animated shimmer effect */}
          {animated && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
          )}
        </motion.div>
      </div>
      
      {showPercentage && (
        <div className="mt-1 text-right">
          <span className="text-sm text-gray-400">
            {Math.round(progress)}%
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Componente de feedback de ação (like, favorite, etc.)
 */
export function ActionFeedback({ 
  type = 'like', 
  active = false, 
  count = 0,
  onClick,
  disabled = false,
  size = 'md',
  className = '' 
}) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    
    setIsAnimating(true);
    onClick?.();
    
    setTimeout(() => setIsAnimating(false), 300);
  };

  const icons = {
    like: Heart,
    favorite: Star,
    zap: Zap
  };

  const colors = {
    like: active ? 'text-red-500' : 'text-gray-400',
    favorite: active ? 'text-yellow-500' : 'text-gray-400',
    zap: active ? 'text-purple-500' : 'text-gray-400'
  };

  const sizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  const Icon = icons[type];

  return (
    <motion.button
      onClick={handleClick}
      disabled={disabled}
      className={`flex items-center space-x-1 transition-colors ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
      } ${className}`}
      whileTap={{ scale: 0.95 }}
      animate={isAnimating ? { scale: [1, 1.2, 1] } : {}}
      transition={{ duration: 0.3 }}
    >
      <Icon 
        size={sizes[size]} 
        className={`${colors[type]} ${active ? 'fill-current' : ''}`} 
      />
      {count > 0 && (
        <span className="text-sm text-gray-400">
          {count > 999 ? `${(count / 1000).toFixed(1)}k` : count}
        </span>
      )}
    </motion.button>
  );
}

/**
 * Componente de status de carregamento
 */
export function LoadingState({ 
  message = 'Carregando...', 
  submessage,
  progress,
  type = 'spinner',
  size = 'md' 
}) {
  const spinnerSizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      {type === 'spinner' && (
        <Loader2 className={`${spinnerSizes[size]} text-purple-500 animate-spin mb-4`} />
      )}
      
      {type === 'progress' && progress !== undefined && (
        <div className="mb-4">
          <CircularProgress progress={progress} size={size} />
        </div>
      )}
      
      <h3 className="text-white font-medium mb-2">{message}</h3>
      
      {submessage && (
        <p className="text-gray-400 text-sm max-w-md">{submessage}</p>
      )}
    </div>
  );
}

/**
 * Componente de estado vazio
 */
export function EmptyState({ 
  icon: Icon = Info,
  title = 'Nenhum item encontrado',
  description,
  action,
  className = '' 
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <Icon size={32} className="text-gray-400" />
      </div>
      
      <h3 className="text-white font-medium mb-2">{title}</h3>
      
      {description && (
        <p className="text-gray-400 text-sm max-w-md mb-4">{description}</p>
      )}
      
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default {
  Toast,
  ToastContainer,
  useToast,
  CircularProgress,
  LinearProgress,
  ActionFeedback,
  LoadingState,
  EmptyState
};

