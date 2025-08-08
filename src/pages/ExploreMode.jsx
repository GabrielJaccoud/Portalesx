import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Scan, History, X, Info, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import Webcam from 'react-webcam';
import { ARService } from '../services/arService';
import APIService from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import AROverlay from '../components/ar/AROverlay';
import CameraScanner from '../components/ar/CameraScanner';

export default function ExploreMode({ onBack }) {
  const { user } = useAuth();
  const webcamRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedPortal, setScannedPortal] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(0);
  const [detectionLoading, setDetectionLoading] = useState(false);
  const [showAROverlay, setShowAROverlay] = useState(false);

  // Carregar histórico de explorações do usuário
  useEffect(() => {
    if (user?.uid) {
      loadUserExplorations();
    }
  }, [user]);

  const loadUserExplorations = async () => {
    try {
      // Primeiro, obter o usuário pelo Firebase UID
      const userResponse = await APIService.getUserByFirebaseUID(user.uid);
      if (userResponse.success) {
        const explorations = await APIService.getUserExplorations(userResponse.data.id);
        if (explorations.success) {
          setScanHistory(explorations.data);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar explorações:', error);
    }
  };

  const handleScan = useCallback(async (screenshot) => {
    setIsScanning(true);
    setDetectionLoading(true);
    setScannedPortal(null);

    try {
      const result = await ARService.detectPortal(screenshot);
      
      if (result.success && result.data.isDetected) {
        const newPortal = {
          id: result.data.portalName + Date.now(),
          name: result.data.portalName,
          imageUrl: screenshot,
          description: result.data.portalDescription,
          arElements: result.data.arElements,
          timestamp: new Date().toISOString(),
          confidence: result.data.confidence
        };

        setScannedPortal(newPortal);

        // Salvar exploração na API se o usuário estiver logado
        if (user?.uid) {
          try {
            // Primeiro, criar um portal temporário ou buscar um existente
            const portalData = {
              name: newPortal.name,
              description: newPortal.description,
              image_url: newPortal.imageUrl,
              creator_id: 1, // Temporário - seria o ID do usuário na API
              ai_analysis: result.data,
              ar_elements: newPortal.arElements,
              tags: ['detected', 'ar']
            };

            // Criar portal na API
            const portalResponse = await APIService.createPortal(portalData);
            
            if (portalResponse.success) {
              // Criar exploração
              const explorationData = {
                user_id: 1, // Temporário - seria o ID do usuário na API
                portal_id: portalResponse.data.id,
                scan_image_url: screenshot,
                detection_confidence: result.data.confidence,
                ar_activated: false
              };

              const explorationResponse = await APIService.createExploration(explorationData);
              
              if (explorationResponse.success) {
                // Atualizar histórico local
                setScanHistory(prev => [explorationResponse.data, ...prev]);
              }
            }
          } catch (apiError) {
            console.error('Erro ao salvar na API:', apiError);
            // Continuar mesmo se a API falhar, salvando apenas localmente
            setScanHistory(prev => [newPortal, ...prev]);
          }
        } else {
          // Se não estiver logado, salvar apenas localmente
          setScanHistory(prev => [newPortal, ...prev]);
        }
      } else {
        alert(result.data?.message || "Nenhum portal detectado desta vez.");
      }
    } catch (error) {
      console.error('Erro na detecção:', error);
      alert("Erro ao analisar a imagem. Tente novamente.");
    } finally {
      setIsScanning(false);
      setDetectionLoading(false);
    }
  }, [user]);

  const handleActivatePortal = useCallback(async () => {
    if (scannedPortal) {
      setShowAROverlay(true);
      // Em um cenário real, aqui você chamaria uma biblioteca de AR para renderizar os arElements
      const activationResult = await ARService.activatePortal(scannedPortal.id);
      if (activationResult.success) {
        console.log("Conteúdo AR ativado:", activationResult.data.arContent);
      } else {
        alert("Erro ao ativar conteúdo AR.");
        setShowAROverlay(false);
      }
    }
  }, [scannedPortal]);

  const handleCloseAR = useCallback(() => {
    setShowAROverlay(false);
  }, []);

  const handleViewHistory = (index) => {
    setCurrentHistoryIndex(index);
    setShowHistory(true);
  };

  const handleCloseHistory = () => {
    setShowHistory(false);
    setCurrentHistoryIndex(0);
  };

  const navigateHistory = (direction) => {
    if (direction === 'next') {
      setCurrentHistoryIndex(prev => (prev + 1) % scanHistory.length);
    } else {
      setCurrentHistoryIndex(prev => (prev - 1 + scanHistory.length) % scanHistory.length);
    }
  };

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: 'environment' // Preferir câmera traseira em mobile
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-blue-900/20 p-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <motion.button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ChevronLeft size={20} />
          <span>Voltar</span>
        </motion.button>

        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
          Modo Explorador
        </h1>

        <motion.button
          onClick={() => setShowHistory(true)}
          className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <History size={20} />
          <span>Histórico</span>
        </motion.button>
      </div>

      {/* Camera View */}
      <div className="relative flex-grow bg-black rounded-xl overflow-hidden shadow-lg">
        <CameraScanner
          onCapture={handleScan}
          isScanning={isScanning || detectionLoading}
          className="w-full h-full"
        />

        {/* Loading Indicator for Detection */}
        {detectionLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-center text-white">
              <Loader2 className="w-16 h-16 mx-auto mb-4 text-purple-400 animate-spin" />
              <p className="text-lg font-medium">Analisando com IA...</p>
              <p className="text-sm text-gray-300">Detectando portais na imagem</p>
            </div>
          </div>
        )}

        {/* Scanned Portal Info */}
        {scannedPortal && !detectionLoading && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 left-4 right-4 bg-gray-900/80 backdrop-blur-md rounded-lg p-4 shadow-xl flex items-center space-x-4"
          >
            <img src={scannedPortal.imageUrl} alt="Portal" className="w-24 h-24 object-cover rounded-md" />
            <div className="flex-grow">
              <h3 className="text-xl font-bold text-white">{scannedPortal.name}</h3>
              <p className="text-gray-300 text-sm">{scannedPortal.description}</p>
              {scannedPortal.arElements && (
                <div className="mt-2">
                  <p className="text-xs text-gray-400">Elementos AR: {scannedPortal.arElements.length}</p>
                </div>
              )}
            </div>
            <motion.button
              onClick={handleActivatePortal}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ativar AR
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* AR Overlay */}
      <AROverlay
        isActive={showAROverlay}
        portalData={scannedPortal}
        onClose={handleCloseAR}
      />

      {/* History Modal */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative w-full max-w-3xl max-h-[90vh] bg-gray-900 rounded-xl overflow-hidden shadow-2xl"
            >
              {/* History Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-700">
                <h2 className="text-xl font-bold text-white">Histórico de Explorações</h2>
                <motion.button
                  onClick={handleCloseHistory}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={24} />
                </motion.button>
              </div>

              {/* History Content */}
              {scanHistory.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <History size={48} className="mx-auto mb-4" />
                  <p>Nenhum portal explorado ainda.</p>
                </div>
              ) : (
                <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {scanHistory.map((portal, index) => (
                      <motion.div
                        key={portal.id}
                        className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleViewHistory(index)}
                      >
                        <img src={portal.imageUrl} alt={portal.name} className="w-full h-32 object-cover" />
                        <div className="p-3">
                          <h4 className="font-semibold text-white truncate">{portal.name}</h4>
                          <p className="text-xs text-gray-400">{new Date(portal.timestamp).toLocaleString()}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed History View */}
      <AnimatePresence>
        {showHistory && scanHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative w-full max-w-4xl max-h-[90vh] bg-gray-900 rounded-xl overflow-hidden shadow-2xl"
            >
              {/* Detailed History Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-700">
                <motion.button
                  onClick={handleCloseHistory}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <ChevronLeft size={24} />
                </motion.button>
                <h2 className="text-xl font-bold text-white">{scanHistory[currentHistoryIndex]?.name}</h2>
                <div className="flex items-center space-x-2">
                  <motion.button
                    onClick={() => navigateHistory('prev')}
                    disabled={scanHistory.length <= 1}
                    className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <ChevronLeft size={20} />
                  </motion.button>
                  <span className="text-gray-400 text-sm">
                    {currentHistoryIndex + 1} / {scanHistory.length}
                  </span>
                  <motion.button
                    onClick={() => navigateHistory('next')}
                    disabled={scanHistory.length <= 1}
                    className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <ChevronRight size={20} />
                  </motion.button>
                </div>
              </div>

              {/* Detailed History Content */}
              {scanHistory[currentHistoryIndex] && (
                <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)] flex flex-col md:flex-row gap-4">
                  <div className="md:w-1/2">
                    <img
                      src={scanHistory[currentHistoryIndex].imageUrl}
                      alt={scanHistory[currentHistoryIndex].name}
                      className="w-full h-auto object-contain rounded-lg shadow-md"
                    />
                  </div>
                  <div className="md:w-1/2 space-y-4 text-white">
                    <div>
                      <h3 className="text-lg font-semibold">Descrição:</h3>
                      <p className="text-gray-300">{scanHistory[currentHistoryIndex].description}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">Data de Exploração:</h3>
                      <p className="text-gray-300">{new Date(scanHistory[currentHistoryIndex].timestamp).toLocaleString()}</p>
                    </div>
                    {/* Adicionar mais detalhes do portal aqui */}
                    <motion.button
                      onClick={handleActivatePortal}
                      className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Ativar Conteúdo AR
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

