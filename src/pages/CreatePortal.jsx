import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, 
  Sparkles, 
  ArrowLeft, 
  Save, 
  Eye,
  Settings,
  Palette,
  Layers,
  Brain
} from 'lucide-react';
import ImageUpload from '../components/upload/ImageUpload';
import ImageGallery from '../components/upload/ImageGallery';
import AIAnalysisPanel from '../components/ai/AIAnalysisPanel';
import ContentPolicyValidator from '../components/policies/ContentPolicyValidator';
import { useAuth } from '../contexts/AuthContext';

export default function CreatePortal({ onBack }) {
  const [step, setStep] = useState(1);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [portalData, setPortalData] = useState({
    title: '',
    description: '',
    category: 'art',
    isPublic: true,
    tags: [],
    hasGeolocation: false,
    usesAI: false
  });
  const [policyValidation, setPolicyValidation] = useState({
    isValid: false,
    acceptedPolicies: {}
  });
  const { userProfile } = useAuth();

  const handleUploadComplete = (images) => {
    const imageArray = Array.isArray(images) ? images : [images];
    setUploadedImages(prev => [...prev, ...imageArray]);
    
    if (imageArray.length > 0 && !selectedImage) {
      setSelectedImage(imageArray[0]);
    }
  };

  const handleUploadError = (error) => {
    console.error('Erro no upload:', error);
    alert(`Erro no upload: ${error}`);
  };

  const handleImageDelete = (deletedImage) => {
    setUploadedImages(prev => prev.filter(img => img.url !== deletedImage.url));
    
    if (selectedImage?.url === deletedImage.url) {
      setSelectedImage(uploadedImages.length > 1 ? uploadedImages[0] : null);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSavePortal = () => {
    // Aqui seria implementada a lógica para salvar o portal
    console.log('Salvando portal:', {
      ...portalData,
      images: uploadedImages,
      selectedImage,
      aiAnalysis
    });
    alert('Portal criado com sucesso! (Funcionalidade em desenvolvimento)');
  };

  const handleAIAnalysisComplete = (analysis) => {
    setAiAnalysis(analysis);
    
    // Detectar se usa IA
    setPortalData(prev => ({ ...prev, usesAI: true }));
    
    // Auto-aplicar sugestões se disponíveis
    if (analysis.metadata) {
      if (analysis.metadata.titles && analysis.metadata.titles.length > 0 && !portalData.title) {
        setPortalData(prev => ({ ...prev, title: analysis.metadata.titles[0] }));
      }
      
      if (analysis.metadata.description && !portalData.description) {
        setPortalData(prev => ({ ...prev, description: analysis.metadata.description }));
      }
      
      if (analysis.metadata.tags && analysis.metadata.tags.length > 0) {
        setPortalData(prev => ({ ...prev, tags: analysis.metadata.tags }));
      }
    }
  };

  const handlePolicyValidationChange = (isValid, acceptedPolicies) => {
    setPolicyValidation({
      isValid,
      acceptedPolicies
    });
  };

  const handleSuggestionApply = (type, suggestion) => {
    switch (type) {
      case 'title':
        setPortalData(prev => ({ ...prev, title: suggestion }));
        break;
      case 'description':
        setPortalData(prev => ({ ...prev, description: suggestion }));
        break;
      case 'tag':
        setPortalData(prev => ({
          ...prev,
          tags: [...new Set([...prev.tags, suggestion])]
        }));
        break;
      case 'call_to_action':
        // Poderia ser usado em um campo específico
        break;
      case 'ar_effect':
        // Armazenar sugestões de AR para uso futuro
        console.log('AR Effect suggestion:', suggestion);
        break;
      default:
        break;
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((stepNumber) => (
        <div key={stepNumber} className="flex items-center">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
            step >= stepNumber 
              ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' 
              : 'bg-gray-700 text-gray-400'
          }`}>
            {stepNumber}
          </div>
          {stepNumber < 3 && (
            <div className={`w-16 h-1 mx-2 ${
              step > stepNumber ? 'bg-gradient-to-r from-purple-500 to-blue-500' : 'bg-gray-700'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <Camera size={64} className="mx-auto mb-4 text-purple-400" />
        <h2 className="text-2xl font-bold text-white mb-2">
          Faça Upload da Sua Arte
        </h2>
        <p className="text-gray-400">
          Selecione as imagens que serão transformadas em portais digitais
        </p>
      </div>

      <ImageUpload
        onUploadComplete={handleUploadComplete}
        onUploadError={handleUploadError}
        multiple={true}
        maxFiles={10}
        folder="portals"
      />

      {uploadedImages.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">
            Suas Imagens ({uploadedImages.length})
          </h3>
          
          <ImageGallery
            images={uploadedImages}
            onImageDelete={handleImageDelete}
            selectable={true}
            selectedImages={selectedImage ? [selectedImage.url] : []}
            onImageSelect={setSelectedImage}
          />
          
          <div className="flex justify-end">
            <motion.button
              onClick={handleNext}
              disabled={uploadedImages.length === 0}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>Próximo</span>
              <Sparkles size={18} />
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <Brain size={64} className="mx-auto mb-4 text-blue-400" />
        <h2 className="text-2xl font-bold text-white mb-2">
          Configure Seu Portal
        </h2>
        <p className="text-gray-400">
          Use IA para analisar sua arte e gerar sugestões automáticas
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Coluna esquerda: Preview e formulário */}
        <div className="space-y-6">
          {/* Preview da imagem selecionada */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Imagem Principal</h3>
            {selectedImage ? (
              <div className="relative">
                <img
                  src={selectedImage.url}
                  alt="Portal principal"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg" />
                <div className="absolute bottom-4 left-4 text-white">
                  <p className="font-medium">{selectedImage.name}</p>
                  <p className="text-sm opacity-75">Imagem principal do portal</p>
                </div>
              </div>
            ) : (
              <div className="w-full h-64 bg-gray-800 rounded-lg flex items-center justify-center">
                <p className="text-gray-400">Nenhuma imagem selecionada</p>
              </div>
            )}
          </div>

          {/* Formulário de configuração */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Título do Portal
              </label>
              <input
                type="text"
                value={portalData.title}
                onChange={(e) => setPortalData({ ...portalData, title: e.target.value })}
                placeholder="Ex: Mona Lisa Digital"
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Descrição
              </label>
              <textarea
                value={portalData.description}
                onChange={(e) => setPortalData({ ...portalData, description: e.target.value })}
                placeholder="Descreva seu portal digital..."
                rows={4}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Categoria
              </label>
              <select
                value={portalData.category}
                onChange={(e) => setPortalData({ ...portalData, category: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
              >
                <option value="art">Arte Clássica</option>
                <option value="modern">Arte Moderna</option>
                <option value="digital">Arte Digital</option>
                <option value="photography">Fotografia</option>
                <option value="sculpture">Escultura</option>
                <option value="other">Outro</option>
              </select>
            </div>

            {/* Tags */}
            {portalData.tags.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {portalData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-purple-500/20 text-purple-300 text-sm rounded-full flex items-center space-x-2"
                    >
                      <span>{tag}</span>
                      <button
                        onClick={() => setPortalData(prev => ({
                          ...prev,
                          tags: prev.tags.filter((_, i) => i !== index)
                        }))}
                        className="text-purple-400 hover:text-purple-300"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isPublic"
                checked={portalData.isPublic}
                onChange={(e) => setPortalData({ ...portalData, isPublic: e.target.checked })}
                className="w-4 h-4 text-purple-600 bg-gray-800 border-gray-600 rounded focus:ring-purple-500"
              />
              <label htmlFor="isPublic" className="text-sm text-gray-300">
                Tornar portal público no marketplace
              </label>
            </div>
          </div>
        </div>

        {/* Coluna direita: Análise de IA */}
        <div>
          <AIAnalysisPanel
            imageUrl={selectedImage?.url}
            onAnalysisComplete={handleAIAnalysisComplete}
            onSuggestionApply={handleSuggestionApply}
          />
        </div>
      </div>

      <div className="flex justify-between">
        <motion.button
          onClick={handlePrevious}
          className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <ArrowLeft size={18} />
          <span>Anterior</span>
        </motion.button>

        <motion.button
          onClick={handleNext}
          disabled={!portalData.title.trim()}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>Próximo</span>
          <Palette size={18} />
        </motion.button>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <Eye size={64} className="mx-auto mb-4 text-green-400" />
        <h2 className="text-2xl font-bold text-white mb-2">
          Revisar e Publicar
        </h2>
        <p className="text-gray-400">
          Confira as informações do seu portal antes de publicar
        </p>
      </div>

      <div className="bg-gray-800/50 rounded-xl p-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Preview do portal */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Preview do Portal</h3>
            {selectedImage && (
              <div className="relative">
                <img
                  src={selectedImage.url}
                  alt={portalData.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent rounded-lg" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h4 className="font-bold text-lg">{portalData.title}</h4>
                  <p className="text-sm opacity-90">por {userProfile?.displayName || 'Você'}</p>
                </div>
                <div className="absolute top-4 right-4">
                  <span className="px-2 py-1 bg-purple-500 text-white text-xs rounded-full">
                    {portalData.category}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Informações do portal */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Informações</h3>
            
            <div>
              <label className="text-sm text-gray-400">Título</label>
              <p className="text-white font-medium">{portalData.title}</p>
            </div>

            <div>
              <label className="text-sm text-gray-400">Descrição</label>
              <p className="text-white">{portalData.description || 'Sem descrição'}</p>
            </div>

            <div>
              <label className="text-sm text-gray-400">Categoria</label>
              <p className="text-white capitalize">{portalData.category}</p>
            </div>

            <div>
              <label className="text-sm text-gray-400">Visibilidade</label>
              <p className="text-white">
                {portalData.isPublic ? 'Público no marketplace' : 'Privado'}
              </p>
            </div>

            <div>
              <label className="text-sm text-gray-400">Imagens</label>
              <p className="text-white">{uploadedImages.length} imagem(ns) enviada(s)</p>
            </div>
          </div>
        </div>

        {/* Galeria de imagens */}
        {uploadedImages.length > 1 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">
              Todas as Imagens ({uploadedImages.length})
            </h3>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {uploadedImages.map((image, index) => (
                <img
                  key={index}
                  src={image.url}
                  alt={`Imagem ${index + 1}`}
                  className={`w-full h-16 object-cover rounded cursor-pointer transition-all ${
                    selectedImage?.url === image.url 
                      ? 'ring-2 ring-purple-500' 
                      : 'hover:opacity-75'
                  }`}
                  onClick={() => setSelectedImage(image)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Validação de Políticas de Conteúdo */}
      <ContentPolicyValidator
        portalData={portalData}
        onValidationChange={handlePolicyValidationChange}
        showValidation={true}
      />

      <div className="flex justify-between">
        <motion.button
          onClick={handlePrevious}
          className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-colors flex items-center space-x-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <ArrowLeft size={18} />
          <span>Anterior</span>
        </motion.button>

        <motion.button
          onClick={handleSavePortal}
          disabled={!policyValidation.isValid}
          className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Save size={18} />
          <span>Publicar Portal</span>
        </motion.button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-blue-900/20 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <motion.button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={20} />
            <span>Voltar</span>
          </motion.button>

          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            Criar Novo Portal
          </h1>

          <div className="w-20" /> {/* Spacer */}
        </div>

        {/* Indicador de passos */}
        {renderStepIndicator()}

        {/* Conteúdo do passo atual */}
        <div className="bg-gray-900/50 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-8">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
}

