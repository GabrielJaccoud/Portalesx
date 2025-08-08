import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  X, 
  Image as ImageIcon, 
  AlertCircle, 
  CheckCircle,
  Loader2,
  Camera,
  Trash2
} from 'lucide-react';
import { useImageUpload } from '../../hooks/useImageUpload';
import { cn } from '../../lib/utils';

export default function ImageUpload({ 
  onUploadComplete, 
  onUploadError,
  multiple = false,
  maxFiles = 5,
  folder = 'portals',
  className = '',
  disabled = false
}) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const fileInputRef = useRef(null);
  
  const { uploadImage, uploadMultipleImages, uploading, progress, error, resetState } = useImageUpload();

  // Criar preview das imagens selecionadas
  const createPreviews = useCallback((files) => {
    const newPreviews = [];
    
    Array.from(files).forEach((file, index) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          newPreviews.push({
            id: `${file.name}_${index}`,
            file,
            url: e.target.result,
            name: file.name,
            size: file.size
          });
          
          if (newPreviews.length === files.length) {
            setPreviews(newPreviews);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }, []);

  // Manipular seleção de arquivos
  const handleFileSelect = useCallback((files) => {
    if (disabled) return;
    
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => file.type.startsWith('image/'));
    
    if (validFiles.length === 0) {
      onUploadError?.('Nenhum arquivo de imagem válido selecionado.');
      return;
    }
    
    const filesToProcess = multiple 
      ? validFiles.slice(0, maxFiles) 
      : [validFiles[0]];
    
    setSelectedFiles(filesToProcess);
    createPreviews(filesToProcess);
    resetState();
  }, [disabled, multiple, maxFiles, createPreviews, resetState, onUploadError]);

  // Eventos de drag & drop
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  }, [disabled, handleFileSelect]);

  // Manipular clique no input
  const handleInputChange = useCallback((e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  }, [handleFileSelect]);

  // Remover arquivo selecionado
  const removeFile = useCallback((fileId) => {
    setPreviews(prev => prev.filter(p => p.id !== fileId));
    setSelectedFiles(prev => prev.filter((_, index) => `${prev[index].name}_${index}` !== fileId));
  }, []);

  // Fazer upload das imagens
  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    
    try {
      let results;
      
      if (multiple && selectedFiles.length > 1) {
        const { results: uploadResults, errors } = await uploadMultipleImages(selectedFiles, folder);
        results = uploadResults;
        
        if (errors.length > 0) {
          console.warn('Alguns uploads falharam:', errors);
        }
      } else {
        const result = await uploadImage(selectedFiles[0], folder);
        results = [result];
      }
      
      setUploadedImages(results);
      onUploadComplete?.(multiple ? results : results[0]);
      
      // Limpar seleção após upload bem-sucedido
      setSelectedFiles([]);
      setPreviews([]);
      
    } catch (error) {
      onUploadError?.(error.message);
    }
  };

  // Abrir seletor de arquivos
  const openFileSelector = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Área de Upload */}
      <motion.div
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300',
          dragActive 
            ? 'border-purple-500 bg-purple-500/10' 
            : 'border-gray-600 hover:border-purple-400',
          disabled && 'opacity-50 cursor-not-allowed',
          uploading && 'pointer-events-none'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileSelector}
        whileHover={!disabled ? { scale: 1.02 } : {}}
        whileTap={!disabled ? { scale: 0.98 } : {}}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />
        
        <div className="space-y-4">
          {uploading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <Loader2 className="w-12 h-12 mx-auto text-purple-500 animate-spin" />
              <div className="space-y-2">
                <p className="text-white font-medium">Fazendo upload...</p>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <motion.div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-sm text-gray-400">{Math.round(progress)}%</p>
              </div>
            </motion.div>
          ) : (
            <>
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                {dragActive ? (
                  <Upload className="w-8 h-8 text-white" />
                ) : (
                  <Camera className="w-8 h-8 text-white" />
                )}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white">
                  {dragActive ? 'Solte as imagens aqui' : 'Selecione ou arraste imagens'}
                </h3>
                <p className="text-gray-400 text-sm">
                  {multiple 
                    ? `Suporte para até ${maxFiles} imagens (JPEG, PNG, WebP - máx. 10MB cada)`
                    : 'Suporte para JPEG, PNG, WebP - máximo 10MB'
                  }
                </p>
              </div>
              
              <motion.button
                type="button"
                className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={disabled}
              >
                Escolher Arquivos
              </motion.button>
            </>
          )}
        </div>
      </motion.div>

      {/* Preview das Imagens Selecionadas */}
      <AnimatePresence>
        {previews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 space-y-4"
          >
            <h4 className="text-lg font-semibold text-white">
              Imagens Selecionadas ({previews.length})
            </h4>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {previews.map((preview) => (
                <motion.div
                  key={preview.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group bg-gray-800/50 rounded-lg overflow-hidden"
                >
                  <img
                    src={preview.url}
                    alt={preview.name}
                    className="w-full h-32 object-cover"
                  />
                  
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(preview.id);
                      }}
                      className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <div className="p-3">
                    <p className="text-sm text-white font-medium truncate">
                      {preview.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {(preview.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="flex space-x-3">
              <motion.button
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0}
                className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Upload className="w-5 h-5 mr-2" />
                Fazer Upload
              </motion.button>
              
              <motion.button
                onClick={() => {
                  setSelectedFiles([]);
                  setPreviews([]);
                  resetState();
                }}
                disabled={uploading}
                className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancelar
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mensagens de Erro */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center space-x-3"
          >
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Imagens Enviadas com Sucesso */}
      <AnimatePresence>
        {uploadedImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg"
          >
            <div className="flex items-center space-x-3 mb-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <h4 className="text-green-400 font-medium">
                Upload concluído com sucesso!
              </h4>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {uploadedImages.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

