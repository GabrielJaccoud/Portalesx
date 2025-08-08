import React from 'react';
import { motion } from 'framer-motion';

/**
 * Componente base de skeleton loading
 */
export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse bg-gray-800 rounded ${className}`}
      {...props}
    />
  );
}

/**
 * Skeleton para cards de portal
 */
export function PortalCardSkeleton() {
  return (
    <motion.div
      className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Imagem skeleton */}
      <div className="relative">
        <Skeleton className="w-full h-48" />
        
        {/* Overlay gradient skeleton */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        
        {/* Status badge skeleton */}
        <div className="absolute top-4 right-4">
          <Skeleton className="w-16 h-6 rounded-full" />
        </div>
        
        {/* Bottom info skeleton */}
        <div className="absolute bottom-4 left-4 right-4">
          <Skeleton className="w-3/4 h-6 mb-2" />
          <Skeleton className="w-1/2 h-4" />
        </div>
      </div>
      
      {/* Footer skeleton */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Skeleton className="w-16 h-4" />
            <Skeleton className="w-16 h-4" />
          </div>
          <Skeleton className="w-8 h-8 rounded-full" />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Skeleton para galeria de imagens
 */
export function ImageGallerySkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="relative aspect-square"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Skeleton className="w-full h-full rounded-lg" />
          
          {/* Action buttons skeleton */}
          <div className="absolute top-2 right-2 flex space-x-1">
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="w-8 h-8 rounded-full" />
          </div>
          
          {/* Selection indicator skeleton */}
          <div className="absolute bottom-2 left-2">
            <Skeleton className="w-6 h-6 rounded-full" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Skeleton para análise de IA
 */
export function AIAnalysisSkeleton() {
  return (
    <motion.div
      className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header skeleton */}
      <div className="flex items-center space-x-3 mb-6">
        <Skeleton className="w-8 h-8 rounded-full" />
        <div className="flex-1">
          <Skeleton className="w-32 h-5 mb-1" />
          <Skeleton className="w-48 h-4" />
        </div>
      </div>
      
      {/* Content skeleton */}
      <div className="space-y-4">
        {/* Analysis sections */}
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-full h-16 rounded-lg" />
          </div>
        ))}
        
        {/* Tags skeleton */}
        <div className="space-y-2">
          <Skeleton className="w-16 h-4" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="w-16 h-6 rounded-full" />
            ))}
          </div>
        </div>
        
        {/* Action buttons skeleton */}
        <div className="flex space-x-2 pt-4">
          <Skeleton className="w-24 h-8 rounded-lg" />
          <Skeleton className="w-32 h-8 rounded-lg" />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Skeleton para lista do marketplace
 */
export function MarketplaceSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="w-48 h-8" />
          <Skeleton className="w-64 h-4" />
        </div>
        <div className="flex space-x-2">
          <Skeleton className="w-32 h-10 rounded-lg" />
          <Skeleton className="w-24 h-10 rounded-lg" />
        </div>
      </div>
      
      {/* Filters skeleton */}
      <div className="flex space-x-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="w-20 h-8 rounded-full" />
        ))}
      </div>
      
      {/* Grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 9 }).map((_, index) => (
          <PortalCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton para perfil de usuário
 */
export function UserProfileSkeleton() {
  return (
    <motion.div
      className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-4 mb-6">
        <Skeleton className="w-16 h-16 rounded-full" />
        <div className="flex-1">
          <Skeleton className="w-32 h-6 mb-2" />
          <Skeleton className="w-48 h-4 mb-1" />
          <Skeleton className="w-24 h-4" />
        </div>
      </div>
      
      {/* Stats skeleton */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="text-center">
            <Skeleton className="w-8 h-8 mx-auto mb-2" />
            <Skeleton className="w-16 h-4 mx-auto" />
          </div>
        ))}
      </div>
      
      {/* Bio skeleton */}
      <div className="space-y-2">
        <Skeleton className="w-full h-4" />
        <Skeleton className="w-3/4 h-4" />
        <Skeleton className="w-1/2 h-4" />
      </div>
    </motion.div>
  );
}

/**
 * Skeleton para scanner AR
 */
export function ARScannerSkeleton() {
  return (
    <motion.div
      className="relative w-full h-96 bg-gray-900 rounded-xl overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Camera placeholder */}
      <Skeleton className="w-full h-full" />
      
      {/* Scanning overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {/* Scanning frame */}
          <div className="w-64 h-64 border-2 border-purple-500 rounded-lg relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-purple-400" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-purple-400" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-purple-400" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-purple-400" />
            
            {/* Scanning line */}
            <motion.div
              className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent"
              animate={{ y: [0, 256, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </div>
          
          {/* Status text */}
          <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
            <Skeleton className="w-32 h-4" />
          </div>
        </div>
      </div>
      
      {/* Controls skeleton */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
        <Skeleton className="w-12 h-12 rounded-full" />
        <Skeleton className="w-16 h-16 rounded-full" />
        <Skeleton className="w-12 h-12 rounded-full" />
      </div>
    </motion.div>
  );
}

/**
 * Skeleton animado com shimmer effect
 */
export function ShimmerSkeleton({ className = '', ...props }) {
  return (
    <div
      className={`relative overflow-hidden bg-gray-800 rounded ${className}`}
      {...props}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-700 to-transparent"
        animate={{ x: ['-100%', '100%'] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

/**
 * Skeleton para lista de comentários
 */
export function CommentsSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          className="flex space-x-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2">
              <Skeleton className="w-24 h-4" />
              <Skeleton className="w-16 h-3" />
            </div>
            <Skeleton className="w-full h-4" />
            <Skeleton className="w-3/4 h-4" />
            <div className="flex space-x-4">
              <Skeleton className="w-12 h-3" />
              <Skeleton className="w-16 h-3" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default Skeleton;

