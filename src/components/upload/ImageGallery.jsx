import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, 
  Trash2, 
  Download, 
  Share2, 
  Heart,
  MoreVertical,
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useImageUpload } from '../../hooks/useImageUpload';

export default function ImageGallery({ 
  images = [], 
  onImageDelete,
  onImageSelect,
  selectable = false,
  selectedImages = [],
  className = ''
}) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [showActions, setShowActions] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const { deleteImage } = useImageUpload();

  const handleImageClick = (image) => {
    if (selectable) {
      onImageSelect?.(image);
    } else {
      setSelectedImage(image);
      setZoom(1);
      setRotation(0);
    }
  };

  const handleDelete = async (image, e) => {
    e?.stopPropagation();
    
    if (window.confirm('Tem certeza que deseja deletar esta imagem?')) {
      try {
        await deleteImage(image.path);
        onImageDelete?.(image);
      } catch (error) {
        console.error('Erro ao deletar imagem:', error);
        alert('Erro ao deletar imagem. Tente novamente.');
      }
    }
  };

  const handleDownload = async (image, e) => {
    e?.stopPropagation();
    
    try {
      const response = await fetch(image.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = image.name || 'imagem.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao baixar imagem:', error);
      alert('Erro ao baixar imagem. Tente novamente.');
    }
  };

  const handleShare = async (image, e) => {
    e?.stopPropagation();
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Imagem do PORTALES',
          text: 'Confira esta imagem incrível!',
          url: image.url
        });
      } catch (error) {
        console.log('Compartilhamento cancelado');
      }
    } else {
      // Fallback: copiar URL
      try {
        await navigator.clipboard.writeText(image.url);
        alert('URL copiada para a área de transferência!');
      } catch (error) {
        console.error('Erro ao copiar URL:', error);
      }
    }
  };

  const copyImageUrl = async (image, e) => {
    e?.stopPropagation();
    
    try {
      await navigator.clipboard.writeText(image.url);
      alert('URL da imagem copiada!');
    } catch (error) {
      console.error('Erro ao copiar URL:', error);
    }
  };

  const openInNewTab = (image, e) => {
    e?.stopPropagation();
    window.open(image.url, '_blank');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Data não disponível';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (images.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
          <Eye className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          Nenhuma imagem encontrada
        </h3>
        <p className="text-gray-400">
          Faça upload de suas primeiras imagens para começar
        </p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
        {images.map((image, index) => (
          <motion.div
            key={image.id || index}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ delay: index * 0.1 }}
            className={`relative group bg-gray-800 rounded-lg overflow-hidden cursor-pointer ${
              selectable && selectedImages.includes(image.id) 
                ? 'ring-2 ring-purple-500' 
                : ''
            }`}
            onClick={() => handleImageClick(image)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Imagem */}
            <div className="aspect-square relative overflow-hidden">
              <img
                src={image.url}
                alt={image.name || 'Imagem'}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                loading="lazy"
              />
              
              {/* Overlay com ações */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="flex space-x-2">
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImage(image);
                    }}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Eye size={16} />
                  </motion.button>
                  
                  <motion.button
                    onClick={(e) => handleDownload(image, e)}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Download size={16} />
                  </motion.button>
                  
                  <motion.button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowActions(showActions === image.id ? null : image.id);
                    }}
                    className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <MoreVertical size={16} />
                  </motion.button>
                </div>
              </div>

              {/* Menu de ações */}
              <AnimatePresence>
                {showActions === image.id && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute top-2 right-2 bg-gray-900/95 backdrop-blur-sm rounded-lg shadow-xl border border-gray-700 p-2 z-10"
                  >
                    <button
                      onClick={(e) => handleShare(image, e)}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition-colors"
                    >
                      <Share2 size={14} />
                      <span>Compartilhar</span>
                    </button>
                    
                    <button
                      onClick={(e) => copyImageUrl(image, e)}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition-colors"
                    >
                      <Copy size={14} />
                      <span>Copiar URL</span>
                    </button>
                    
                    <button
                      onClick={(e) => openInNewTab(image, e)}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition-colors"
                    >
                      <ExternalLink size={14} />
                      <span>Abrir</span>
                    </button>
                    
                    <hr className="my-1 border-gray-700" />
                    
                    <button
                      onClick={(e) => handleDelete(image, e)}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Deletar</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Indicador de seleção */}
              {selectable && (
                <div className="absolute top-2 left-2">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedImages.includes(image.id)
                      ? 'bg-purple-500 border-purple-500'
                      : 'bg-black/50 border-white/50'
                  }`}>
                    {selectedImages.includes(image.id) && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-3 h-3 bg-white rounded-full"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Informações da imagem */}
            <div className="p-3">
              <h4 className="text-sm font-medium text-white truncate">
                {image.name || 'Imagem sem nome'}
              </h4>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-400">
                  {image.size ? formatFileSize(image.size) : 'Tamanho desconhecido'}
                </span>
                {image.createdAt && (
                  <span className="text-xs text-gray-400">
                    {formatDate(image.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal de visualização */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl max-h-full bg-gray-900 rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-700">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedImage.name || 'Imagem'}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {selectedImage.size && formatFileSize(selectedImage.size)}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <ZoomOut size={20} />
                  </button>
                  
                  <span className="text-sm text-gray-400 min-w-[60px] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  
                  <button
                    onClick={() => setZoom(Math.min(3, zoom + 0.25))}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <ZoomIn size={20} />
                  </button>
                  
                  <button
                    onClick={() => setRotation(rotation + 90)}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <RotateCw size={20} />
                  </button>
                  
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Imagem */}
              <div className="relative overflow-auto max-h-[70vh] flex items-center justify-center p-4">
                <img
                  src={selectedImage.url}
                  alt={selectedImage.name || 'Imagem'}
                  className="max-w-full max-h-full object-contain transition-transform duration-300"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`
                  }}
                />
              </div>

              {/* Footer com ações */}
              <div className="flex items-center justify-between p-4 border-t border-gray-700">
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => handleDownload(selectedImage, e)}
                    className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <Download size={16} />
                    <span>Baixar</span>
                  </button>
                  
                  <button
                    onClick={(e) => handleShare(selectedImage, e)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    <Share2 size={16} />
                    <span>Compartilhar</span>
                  </button>
                </div>
                
                <button
                  onClick={(e) => handleDelete(selectedImage, e)}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                  <span>Deletar</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

