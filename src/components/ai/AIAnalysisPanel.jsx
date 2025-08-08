import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Eye, 
  Palette, 
  Sparkles, 
  Tag, 
  Wand2,
  ChevronDown,
  ChevronRight,
  Copy,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAI } from '../../hooks/useAI';

export default function AIAnalysisPanel({ 
  imageUrl, 
  onAnalysisComplete,
  onSuggestionApply,
  className = '' 
}) {
  const [expandedSections, setExpandedSections] = useState({
    detection: true,
    artwork: false,
    metadata: false,
    ar_suggestions: false
  });
  
  const { 
    loading, 
    error, 
    results, 
    analyzeImageComplete,
    clearError 
  } = useAI();

  const handleAnalyze = async () => {
    if (!imageUrl) return;
    
    const analysisResults = await analyzeImageComplete(imageUrl);
    if (analysisResults) {
      onAnalysisComplete?.(analysisResults);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // Aqui você poderia adicionar um toast de sucesso
    } catch (error) {
      console.error('Erro ao copiar:', error);
    }
  };

  const applySuggestion = (type, suggestion) => {
    onSuggestionApply?.(type, suggestion);
  };

  const renderDetectionSection = () => {
    const detection = results.detection;
    if (!detection) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 rounded-lg p-4"
      >
        <button
          onClick={() => toggleSection('detection')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-3">
            <Eye className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Detecção de Arte</h3>
          </div>
          {expandedSections.detection ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </button>

        <AnimatePresence>
          {expandedSections.detection && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-3"
            >
              <div className="flex items-center space-x-3">
                {detection.is_artwork ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-400" />
                )}
                <span className="text-white font-medium">
                  {detection.is_artwork ? 'Arte detectada' : 'Arte não detectada'}
                </span>
                <span className="text-sm text-gray-400">
                  ({Math.round(detection.confidence * 100)}% confiança)
                </span>
              </div>

              {detection.art_type && (
                <div>
                  <span className="text-sm text-gray-400">Tipo: </span>
                  <span className="text-white">{detection.art_type}</span>
                </div>
              )}

              <div>
                <span className="text-sm text-gray-400">Adequada para portal: </span>
                <span className={`font-medium ${
                  detection.suitable_for_portal ? 'text-green-400' : 'text-red-400'
                }`}>
                  {detection.suitable_for_portal ? 'Sim' : 'Não'}
                </span>
              </div>

              {detection.reasoning && (
                <div className="bg-gray-700/50 rounded p-3">
                  <p className="text-sm text-gray-300">{detection.reasoning}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderArtworkSection = () => {
    const artwork = results.artwork;
    if (!artwork) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 rounded-lg p-4"
      >
        <button
          onClick={() => toggleSection('artwork')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-3">
            <Palette className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">Análise Artística</h3>
          </div>
          {expandedSections.artwork ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </button>

        <AnimatePresence>
          {expandedSections.artwork && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {artwork.style && (
                  <div>
                    <span className="text-sm text-gray-400">Estilo:</span>
                    <p className="text-white font-medium">{artwork.style}</p>
                  </div>
                )}

                {artwork.period && (
                  <div>
                    <span className="text-sm text-gray-400">Período:</span>
                    <p className="text-white font-medium">{artwork.period}</p>
                  </div>
                )}

                {artwork.technique && (
                  <div>
                    <span className="text-sm text-gray-400">Técnica:</span>
                    <p className="text-white font-medium">{artwork.technique}</p>
                  </div>
                )}

                {artwork.colors && (
                  <div>
                    <span className="text-sm text-gray-400">Cores:</span>
                    <p className="text-white font-medium">{artwork.colors}</p>
                  </div>
                )}
              </div>

              {artwork.composition && (
                <div>
                  <span className="text-sm text-gray-400">Composição:</span>
                  <p className="text-white mt-1">{artwork.composition}</p>
                </div>
              )}

              {artwork.emotions && (
                <div>
                  <span className="text-sm text-gray-400">Emoções:</span>
                  <p className="text-white mt-1">{artwork.emotions}</p>
                </div>
              )}

              {artwork.tags && Array.isArray(artwork.tags) && (
                <div>
                  <span className="text-sm text-gray-400 block mb-2">Tags sugeridas:</span>
                  <div className="flex flex-wrap gap-2">
                    {artwork.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full cursor-pointer hover:bg-purple-500/30 transition-colors"
                        onClick={() => applySuggestion('tag', tag)}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderMetadataSection = () => {
    const metadata = results.metadata;
    if (!metadata) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 rounded-lg p-4"
      >
        <button
          onClick={() => toggleSection('metadata')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-3">
            <Tag className="w-5 h-5 text-green-400" />
            <h3 className="text-lg font-semibold text-white">Sugestões de Conteúdo</h3>
          </div>
          {expandedSections.metadata ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </button>

        <AnimatePresence>
          {expandedSections.metadata && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-4"
            >
              {metadata.titles && Array.isArray(metadata.titles) && (
                <div>
                  <span className="text-sm text-gray-400 block mb-2">Títulos sugeridos:</span>
                  <div className="space-y-2">
                    {metadata.titles.map((title, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-700/50 rounded p-3 cursor-pointer hover:bg-gray-700 transition-colors"
                        onClick={() => applySuggestion('title', title)}
                      >
                        <span className="text-white">{title}</span>
                        <Copy size={16} className="text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {metadata.description && (
                <div>
                  <span className="text-sm text-gray-400 block mb-2">Descrição sugerida:</span>
                  <div
                    className="bg-gray-700/50 rounded p-3 cursor-pointer hover:bg-gray-700 transition-colors"
                    onClick={() => applySuggestion('description', metadata.description)}
                  >
                    <p className="text-white text-sm leading-relaxed">{metadata.description}</p>
                    <Copy size={16} className="text-gray-400 mt-2" />
                  </div>
                </div>
              )}

              {metadata.call_to_action && (
                <div>
                  <span className="text-sm text-gray-400 block mb-2">Chamada para ação:</span>
                  <div
                    className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded p-3 cursor-pointer hover:from-purple-500/30 hover:to-blue-500/30 transition-colors"
                    onClick={() => applySuggestion('call_to_action', metadata.call_to_action)}
                  >
                    <p className="text-white font-medium">{metadata.call_to_action}</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  const renderARSection = () => {
    const ar = results.ar_suggestions;
    if (!ar) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 rounded-lg p-4"
      >
        <button
          onClick={() => toggleSection('ar_suggestions')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center space-x-3">
            <Wand2 className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-semibold text-white">Sugestões de Realidade Aumentada</h3>
          </div>
          {expandedSections.ar_suggestions ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
        </button>

        <AnimatePresence>
          {expandedSections.ar_suggestions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-4"
            >
              {Object.entries(ar).map(([category, suggestions]) => {
                if (!Array.isArray(suggestions)) return null;
                
                return (
                  <div key={category}>
                    <span className="text-sm text-gray-400 block mb-2 capitalize">
                      {category.replace(/_/g, ' ')}:
                    </span>
                    <div className="space-y-2">
                      {suggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="bg-gray-700/50 rounded p-3 cursor-pointer hover:bg-gray-700 transition-colors"
                          onClick={() => applySuggestion('ar_effect', { category, suggestion })}
                        >
                          <p className="text-white text-sm">{suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Brain className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Análise com IA</h2>
        </div>
        
        <motion.button
          onClick={handleAnalyze}
          disabled={loading || !imageUrl}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          <span>{loading ? 'Analisando...' : 'Analisar Imagem'}</span>
        </motion.button>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center justify-between"
        >
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <p className="text-red-400">{error}</p>
          </div>
          <button
            onClick={clearError}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}

      {/* Loading State */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-gray-800/50 rounded-lg p-8 text-center"
        >
          <Loader2 className="w-8 h-8 mx-auto mb-4 text-purple-400 animate-spin" />
          <p className="text-white font-medium">Analisando imagem com IA...</p>
          <p className="text-gray-400 text-sm mt-2">
            Isso pode levar alguns segundos
          </p>
        </motion.div>
      )}

      {/* Results */}
      {!loading && Object.keys(results).length > 0 && (
        <div className="space-y-4">
          {renderDetectionSection()}
          {renderArtworkSection()}
          {renderMetadataSection()}
          {renderARSection()}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && Object.keys(results).length === 0 && imageUrl && (
        <div className="bg-gray-800/50 rounded-lg p-8 text-center">
          <Brain className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-white mb-2">
            Pronto para Análise
          </h3>
          <p className="text-gray-400 mb-4">
            Clique em "Analisar Imagem" para descobrir insights sobre sua arte
          </p>
        </div>
      )}
    </div>
  );
}

