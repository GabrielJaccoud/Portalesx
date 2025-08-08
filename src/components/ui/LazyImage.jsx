import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * Componente de imagem com lazy loading e otimizações
 */
export default function LazyImage({
  src,
  alt,
  placeholder,
  className = '',
  width,
  height,
  onLoad,
  onError,
  threshold = 0.1,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);
  const observerRef = useRef(null);

  // Intersection Observer para lazy loading
  useEffect(() => {
    if (!imgRef.current) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observerRef.current?.disconnect();
        }
      },
      { threshold }
    );

    observerRef.current.observe(imgRef.current);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [threshold]);

  const handleLoad = (e) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  const handleError = (e) => {
    setHasError(true);
    onError?.(e);
  };

  // Placeholder blur enquanto carrega
  const placeholderStyle = placeholder ? {
    backgroundImage: `url(${placeholder})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: 'blur(5px)',
    transform: 'scale(1.1)'
  } : {};

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden ${className}`}
      style={{ width, height }}
      {...props}
    >
      {/* Placeholder blur */}
      {placeholder && !isLoaded && !hasError && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={placeholderStyle}
        />
      )}

      {/* Skeleton loader */}
      {!placeholder && !isLoaded && !hasError && (
        <div className="absolute inset-0 bg-gray-800 animate-pulse">
          <div className="w-full h-full bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 animate-shimmer" />
        </div>
      )}

      {/* Imagem principal */}
      {isInView && !hasError && (
        <motion.img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={handleLoad}
          onError={handleError}
          loading="lazy"
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Estado de erro */}
      {hasError && (
        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <svg
              className="w-12 h-12 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-sm">Erro ao carregar imagem</p>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isInView && !isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

/**
 * Componente de imagem responsiva com múltiplas versões
 */
export function ResponsiveImage({
  src,
  srcSet,
  sizes = '100vw',
  alt,
  placeholder,
  className = '',
  aspectRatio = '16/9',
  ...props
}) {
  return (
    <div
      className={`relative w-full ${className}`}
      style={{ aspectRatio }}
    >
      <LazyImage
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        placeholder={placeholder}
        className="absolute inset-0 w-full h-full"
        {...props}
      />
    </div>
  );
}

/**
 * Componente de avatar com fallback
 */
export function AvatarImage({
  src,
  alt,
  size = 'md',
  fallback,
  className = '',
  ...props
}) {
  const [hasError, setHasError] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const handleError = () => {
    setHasError(true);
  };

  if (hasError || !src) {
    return (
      <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-semibold ${className}`}>
        {fallback || alt?.charAt(0)?.toUpperCase() || '?'}
      </div>
    );
  }

  return (
    <LazyImage
      src={src}
      alt={alt}
      className={`${sizeClasses[size]} rounded-full ${className}`}
      onError={handleError}
      {...props}
    />
  );
}

/**
 * Hook para otimizar carregamento de imagens
 */
export function useImagePreloader(imageUrls) {
  const [loadedImages, setLoadedImages] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const preloadImages = async (urls) => {
    setIsLoading(true);
    
    const promises = urls.map(url => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          setLoadedImages(prev => new Set([...prev, url]));
          resolve(url);
        };
        img.onerror = () => resolve(null);
        img.src = url;
      });
    });

    await Promise.all(promises);
    setIsLoading(false);
  };

  useEffect(() => {
    if (imageUrls && imageUrls.length > 0) {
      preloadImages(imageUrls);
    }
  }, [imageUrls]);

  return {
    loadedImages,
    isLoading,
    preloadImages
  };
}

