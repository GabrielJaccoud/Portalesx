import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, Eye, Volume2, VolumeX } from 'lucide-react';

export default function AROverlay({ 
  isActive, 
  portalData, 
  onClose,
  className = '' 
}) {
  const [activeElements, setActiveElements] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    if (isActive && portalData?.arElements) {
      // Simular ativação gradual dos elementos AR
      portalData.arElements.forEach((element, index) => {
        setTimeout(() => {
          setActiveElements(prev => [...prev, { id: index, name: element, active: true }]);
        }, index * 500);
      });
    } else {
      setActiveElements([]);
    }
  }, [isActive, portalData]);

  if (!isActive || !portalData) return null;

  const renderARElement = (element, index) => {
    const animations = {
      'partículas de luz cintilantes': {
        component: (
          <motion.div
            key={`particles-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </motion.div>
        )
      },
      'borboletas 3D voando': {
        component: (
          <motion.div
            key={`butterflies-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-2xl"
                style={{
                  left: `${Math.random() * 80 + 10}%`,
                  top: `${Math.random() * 80 + 10}%`,
                }}
                animate={{
                  x: [0, 50, -30, 20, 0],
                  y: [0, -30, 20, -10, 0],
                  rotate: [0, 15, -10, 5, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: i * 0.5,
                }}
              >
                🦋
              </motion.div>
            ))}
          </motion.div>
        )
      },
      'névoa suave no chão': {
        component: (
          <motion.div
            key={`mist-${index}`}
            className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-200/30 to-transparent pointer-events-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          />
        )
      },
      'livros flutuando': {
        component: (
          <motion.div
            key={`books-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-3xl"
                style={{
                  left: `${Math.random() * 80 + 10}%`,
                  top: `${Math.random() * 80 + 10}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              >
                📚
              </motion.div>
            ))}
          </motion.div>
        )
      },
      'flores desabrochando': {
        component: (
          <motion.div
            key={`flowers-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-4xl"
                style={{
                  left: `${Math.random() * 80 + 10}%`,
                  top: `${Math.random() * 80 + 10}%`,
                }}
                initial={{ scale: 0, rotate: 0 }}
                animate={{ 
                  scale: [0, 1.2, 1],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.4,
                }}
              >
                🌸
              </motion.div>
            ))}
          </motion.div>
        )
      },
      'água corrente': {
        component: (
          <motion.div
            key={`water-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-blue-300/20 via-transparent to-blue-500/20"
              animate={{
                backgroundPosition: ['0% 0%', '100% 100%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </motion.div>
        )
      },
      'luzes piscando': {
        component: (
          <motion.div
            key={`lights-${index}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 bg-purple-400 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.5, 0.5],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </motion.div>
        )
      }
    };

    const elementAnimation = animations[element.name.toLowerCase()];
    return elementAnimation ? elementAnimation.component : null;
  };

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 ${className}`}
        >
          {/* AR Elements */}
          <div className="absolute inset-0">
            {activeElements.map((element, index) => 
              renderARElement(element, index)
            )}
          </div>

          {/* AR Controls */}
          <div className="absolute top-4 right-4 flex flex-col space-y-2">
            <motion.button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-3 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </motion.button>
            
            <motion.button
              onClick={onClose}
              className="p-3 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Fechar AR Overlay"
            >
              <Eye size={20} />
            </motion.button>
          </div>

          {/* Portal Info */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-md rounded-lg p-4"
          >
            <h3 className="text-xl font-bold text-white mb-2">{portalData.name}</h3>
            <p className="text-gray-300 text-sm mb-3">{portalData.description}</p>
            
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-300">
                {activeElements.length} / {portalData.arElements?.length || 0} elementos ativos
              </span>
            </div>
          </motion.div>

          {/* AR Status Indicator */}
          <motion.div
            className="absolute top-4 left-4 flex items-center space-x-2 bg-green-500/20 backdrop-blur-sm rounded-full px-3 py-2"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Zap className="w-4 h-4 text-green-400" />
            <span className="text-sm text-green-400 font-medium">AR ATIVO</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

