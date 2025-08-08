import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Transição de fade in/out
 */
export function FadeTransition({ 
  children, 
  duration = 0.3, 
  delay = 0,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de slide
 */
export function SlideTransition({ 
  children, 
  direction = 'right',
  duration = 0.3,
  delay = 0,
  distance = 20,
  className = '',
  ...props 
}) {
  const directions = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance }
  };

  return (
    <motion.div
      initial={directions[direction]}
      animate={{ x: 0, y: 0 }}
      exit={directions[direction]}
      transition={{ duration, delay, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de escala
 */
export function ScaleTransition({ 
  children, 
  duration = 0.3,
  delay = 0,
  scale = 0.9,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      initial={{ scale, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale, opacity: 0 }}
      transition={{ duration, delay, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de rotação
 */
export function RotateTransition({ 
  children, 
  duration = 0.5,
  delay = 0,
  rotation = 180,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      initial={{ rotate: -rotation, opacity: 0 }}
      animate={{ rotate: 0, opacity: 1 }}
      exit={{ rotate: rotation, opacity: 0 }}
      transition={{ duration, delay, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de flip
 */
export function FlipTransition({ 
  children, 
  duration = 0.6,
  delay = 0,
  axis = 'y',
  className = '',
  ...props 
}) {
  const flipProps = axis === 'y' 
    ? { rotateY: 180 }
    : { rotateX: 180 };

  return (
    <motion.div
      initial={flipProps}
      animate={{ rotateX: 0, rotateY: 0 }}
      exit={flipProps}
      transition={{ duration, delay, ease: 'easeInOut' }}
      style={{ transformStyle: 'preserve-3d' }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de bounce
 */
export function BounceTransition({ 
  children, 
  duration = 0.6,
  delay = 0,
  bounceHeight = 20,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      initial={{ y: bounceHeight, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: bounceHeight, opacity: 0 }}
      transition={{ 
        duration, 
        delay,
        type: 'spring',
        stiffness: 300,
        damping: 20
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de blur
 */
export function BlurTransition({ 
  children, 
  duration = 0.4,
  delay = 0,
  blurAmount = 10,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      initial={{ filter: `blur(${blurAmount}px)`, opacity: 0 }}
      animate={{ filter: 'blur(0px)', opacity: 1 }}
      exit={{ filter: `blur(${blurAmount}px)`, opacity: 0 }}
      transition={{ duration, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de página completa
 */
export function PageTransition({ 
  children, 
  type = 'slide',
  direction = 'right',
  duration = 0.3,
  className = 'min-h-screen',
  ...props 
}) {
  const transitions = {
    fade: FadeTransition,
    slide: SlideTransition,
    scale: ScaleTransition,
    blur: BlurTransition
  };

  const TransitionComponent = transitions[type] || FadeTransition;

  return (
    <TransitionComponent
      direction={direction}
      duration={duration}
      className={className}
      {...props}
    >
      {children}
    </TransitionComponent>
  );
}

/**
 * Transição staggered para listas
 */
export function StaggeredTransition({ 
  children, 
  staggerDelay = 0.1,
  duration = 0.3,
  type = 'fade',
  className = '',
  ...props 
}) {
  const childrenArray = React.Children.toArray(children);

  return (
    <div className={className} {...props}>
      {childrenArray.map((child, index) => {
        const TransitionComponent = {
          fade: FadeTransition,
          slide: SlideTransition,
          scale: ScaleTransition,
          bounce: BounceTransition
        }[type] || FadeTransition;

        return (
          <TransitionComponent
            key={index}
            delay={index * staggerDelay}
            duration={duration}
          >
            {child}
          </TransitionComponent>
        );
      })}
    </div>
  );
}

/**
 * Transição de modal/overlay
 */
export function ModalTransition({ 
  children, 
  isOpen,
  onClose,
  overlayClassName = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50',
  contentClassName = 'fixed inset-4 md:inset-8 lg:inset-16 bg-gray-900 rounded-xl border border-gray-700 overflow-hidden',
  ...props 
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={overlayClassName}
            onClick={onClose}
          />
          
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={contentClassName}
            onClick={(e) => e.stopPropagation()}
            {...props}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * Transição de drawer/sidebar
 */
export function DrawerTransition({ 
  children, 
  isOpen,
  onClose,
  side = 'right',
  width = '320px',
  overlayClassName = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50',
  ...props 
}) {
  const slideDirections = {
    left: { x: '-100%' },
    right: { x: '100%' },
    top: { y: '-100%' },
    bottom: { y: '100%' }
  };

  const positions = {
    left: 'left-0 top-0 bottom-0',
    right: 'right-0 top-0 bottom-0',
    top: 'top-0 left-0 right-0',
    bottom: 'bottom-0 left-0 right-0'
  };

  const sizes = {
    left: { width },
    right: { width },
    top: { height: width },
    bottom: { height: width }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={overlayClassName}
            onClick={onClose}
          />
          
          {/* Drawer */}
          <motion.div
            initial={slideDirections[side]}
            animate={{ x: 0, y: 0 }}
            exit={slideDirections[side]}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={`fixed bg-gray-900 border-gray-700 z-50 ${positions[side]} ${
              side === 'left' ? 'border-r' : 
              side === 'right' ? 'border-l' :
              side === 'top' ? 'border-b' : 'border-t'
            }`}
            style={sizes[side]}
            {...props}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * Transição de accordion/collapse
 */
export function CollapseTransition({ 
  children, 
  isOpen,
  duration = 0.3,
  className = '',
  ...props 
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration, ease: 'easeInOut' }}
          className={`overflow-hidden ${className}`}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Transição de hover para cards
 */
export function HoverTransition({ 
  children, 
  scale = 1.02,
  duration = 0.2,
  className = '',
  ...props 
}) {
  return (
    <motion.div
      whileHover={{ scale, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration, ease: 'easeOut' }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Transição de loading/skeleton
 */
export function SkeletonTransition({ 
  children, 
  isLoading,
  skeleton,
  duration = 0.3,
  className = '',
  ...props 
}) {
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className={className}
          {...props}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className={className}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default {
  FadeTransition,
  SlideTransition,
  ScaleTransition,
  RotateTransition,
  FlipTransition,
  BounceTransition,
  BlurTransition,
  PageTransition,
  StaggeredTransition,
  ModalTransition,
  DrawerTransition,
  CollapseTransition,
  HoverTransition,
  SkeletonTransition
};

