import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Camera, Scan, RotateCcw, Flashlight, Settings } from 'lucide-react';
import Webcam from 'react-webcam';

export default function CameraScanner({ 
  onCapture, 
  isScanning = false,
  className = '' 
}) {
  const webcamRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: facingMode,
    torch: flashEnabled // Para dispositivos que suportam flash
  };

  const handleCapture = useCallback(() => {
    if (webcamRef.current) {
      const screenshot = webcamRef.current.getScreenshot();
      if (screenshot) {
        onCapture(screenshot);
      }
    }
  }, [onCapture]);

  const switchCamera = useCallback(() => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  }, []);

  const toggleFlash = useCallback(() => {
    setFlashEnabled(prev => !prev);
  }, []);

  const handleUserMedia = useCallback(() => {
    setIsCameraReady(true);
    setCameraError(null);
  }, []);

  const handleUserMediaError = useCallback((error) => {
    console.error("Camera error:", error);
    setCameraError(error.message || "Erro ao acessar a câmera");
    setIsCameraReady(false);
  }, []);

  return (
    <div className={`relative w-full h-full bg-black rounded-xl overflow-hidden ${className}`}>
      {/* Camera Error */}
      {cameraError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white text-center p-4">
          <div>
            <Camera size={48} className="mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">Erro na Câmera</h3>
            <p className="text-gray-400 text-sm">{cameraError}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      )}

      {/* Camera Loading */}
      {!isCameraReady && !cameraError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Camera size={48} className="mx-auto mb-4 text-purple-400" />
            </motion.div>
            <p className="text-gray-400">Iniciando câmera...</p>
          </div>
        </div>
      )}

      {/* Webcam */}
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={videoConstraints}
        className="absolute inset-0 w-full h-full object-cover"
        onUserMedia={handleUserMedia}
        onUserMediaError={handleUserMediaError}
      />

      {/* Scanner Overlay */}
      {isCameraReady && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Scanner Frame */}
          <div className={`relative w-3/4 h-3/4 border-4 rounded-lg transition-colors duration-300 ${
            isScanning ? 'border-yellow-400 animate-pulse' : 'border-purple-500/50'
          }`}>
            {/* Corner Indicators */}
            <div className="absolute -top-2 -left-2 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-lg" />
            <div className="absolute -top-2 -right-2 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-lg" />
            <div className="absolute -bottom-2 -left-2 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-lg" />
            <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b-4 border-r-4 border-white rounded-br-lg" />
            
            {/* Center Scan Icon */}
            <Scan className={`absolute inset-0 w-full h-full transition-colors duration-300 ${
              isScanning ? 'text-yellow-400' : 'text-purple-500/50'
            }`} />
            
            {/* Scanning Line */}
            {isScanning && (
              <motion.div
                className="absolute top-0 left-0 w-full h-1 bg-yellow-400 shadow-lg"
                initial={{ y: '0%' }}
                animate={{ y: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            )}
          </div>

          {/* Scanning Status */}
          {isScanning && (
            <motion.div
              className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-yellow-500/20 backdrop-blur-sm rounded-full px-4 py-2"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <span className="text-yellow-400 font-medium text-sm">Escaneando...</span>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Camera Controls */}
      {isCameraReady && (
        <div className="absolute top-4 right-4 flex flex-col space-y-2 pointer-events-auto">
          <motion.button
            onClick={switchCamera}
            className="p-3 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Alternar câmera"
          >
            <RotateCcw size={20} />
          </motion.button>
          
          <motion.button
            onClick={toggleFlash}
            className="p-3 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Flash"
          >
            {flashEnabled ? <Flashlight size={20} /> : <Flashlight size={20} className="opacity-50" />}
          </motion.button>
        </div>
      )}

      {/* Capture Button */}
      {isCameraReady && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <motion.button
            onClick={handleCapture}
            disabled={isScanning}
            className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full border-4 border-white/50 flex items-center justify-center hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <div className="w-12 h-12 bg-white rounded-full" />
          </motion.button>
        </div>
      )}

      {/* Grid Overlay (optional) */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="w-full h-full grid grid-cols-3 grid-rows-3">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="border border-white/20" />
          ))}
        </div>
      </div>
    </div>
  );
}

