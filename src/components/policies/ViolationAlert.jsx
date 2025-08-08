import React, { useState } from 'react'
import { AlertTriangle, X, ExternalLink, MessageCircle, Flag, Eye } from 'lucide-react'

const ViolationAlert = ({ 
  violation, 
  onClose, 
  onAppeal, 
  onViewPolicy,
  isOpen = true 
}) => {
  const [showAppealForm, setShowAppealForm] = useState(false)
  const [appealText, setAppealText] = useState('')
  const [isSubmittingAppeal, setIsSubmittingAppeal] = useState(false)

  if (!isOpen || !violation) return null

  const getViolationIcon = (type) => {
    switch (type) {
      case 'content':
        return <Flag className="w-6 h-6 text-red-400" />
      case 'safety':
        return <AlertTriangle className="w-6 h-6 text-yellow-400" />
      case 'copyright':
        return <Eye className="w-6 h-6 text-blue-400" />
      default:
        return <AlertTriangle className="w-6 h-6 text-red-400" />
    }
  }

  const getViolationColor = (type) => {
    switch (type) {
      case 'content':
        return 'border-red-500/30 bg-red-900/20'
      case 'safety':
        return 'border-yellow-500/30 bg-yellow-900/20'
      case 'copyright':
        return 'border-blue-500/30 bg-blue-900/20'
      default:
        return 'border-red-500/30 bg-red-900/20'
    }
  }

  const getSeverityText = (severity) => {
    switch (severity) {
      case 'low':
        return { text: 'Aviso', color: 'text-yellow-400' }
      case 'medium':
        return { text: 'Moderado', color: 'text-orange-400' }
      case 'high':
        return { text: 'Grave', color: 'text-red-400' }
      case 'critical':
        return { text: 'Crítico', color: 'text-red-500' }
      default:
        return { text: 'Moderado', color: 'text-orange-400' }
    }
  }

  const handleSubmitAppeal = async () => {
    if (!appealText.trim()) return

    setIsSubmittingAppeal(true)
    
    try {
      // Simular envio de contestação
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      onAppeal?.({
        violationId: violation.id,
        appealText: appealText.trim(),
        timestamp: new Date().toISOString()
      })
      
      setShowAppealForm(false)
      setAppealText('')
      alert('Contestação enviada com sucesso! Nossa equipe analisará em até 48 horas.')
    } catch (error) {
      alert('Erro ao enviar contestação. Tente novamente.')
    } finally {
      setIsSubmittingAppeal(false)
    }
  }

  const severityInfo = getSeverityText(violation.severity)

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`max-w-2xl w-full rounded-2xl border ${getViolationColor(violation.type)} overflow-hidden`}>
        {/* Header */}
        <div className="p-6 border-b border-gray-700/50">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              {getViolationIcon(violation.type)}
              <div>
                <h2 className="text-xl font-bold text-white mb-1">
                  Violação de Política Detectada
                </h2>
                <div className="flex items-center space-x-3">
                  <span className={`text-sm font-medium ${severityInfo.color}`}>
                    Severidade: {severityInfo.text}
                  </span>
                  <span className="text-gray-400 text-sm">
                    {new Date(violation.timestamp).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Violation Details */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">
              Detalhes da Violação
            </h3>
            
            <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
              <div>
                <span className="text-gray-400 text-sm">Portal Afetado:</span>
                <p className="text-white font-medium">{violation.portalTitle}</p>
              </div>
              
              <div>
                <span className="text-gray-400 text-sm">Regra Violada:</span>
                <p className="text-white">{violation.rule}</p>
              </div>
              
              <div>
                <span className="text-gray-400 text-sm">Descrição:</span>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {violation.description}
                </p>
              </div>

              {violation.specificIssues && violation.specificIssues.length > 0 && (
                <div>
                  <span className="text-gray-400 text-sm">Problemas Identificados:</span>
                  <ul className="text-gray-300 text-sm mt-1 space-y-1">
                    {violation.specificIssues.map((issue, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-red-400 mt-1">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Action Taken */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">
              Ação Tomada
            </h3>
            
            <div className="bg-gray-800/50 rounded-lg p-4">
              <p className="text-gray-300 text-sm">
                {violation.action}
              </p>
              
              {violation.temporaryAction && (
                <div className="mt-3 p-3 bg-yellow-900/30 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-300 text-sm">
                    <strong>Ação Temporária:</strong> {violation.temporaryAction}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Appeal Form */}
          {showAppealForm ? (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">
                Contestar Decisão
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Explique por que você acredita que esta decisão está incorreta:
                  </label>
                  <textarea
                    value={appealText}
                    onChange={(e) => setAppealText(e.target.value)}
                    placeholder="Descreva sua contestação de forma clara e respeitosa..."
                    className="w-full h-32 bg-gray-800 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
                    maxLength={1000}
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    {appealText.length}/1000 caracteres
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handleSubmitAppeal}
                    disabled={!appealText.trim() || isSubmittingAppeal}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {isSubmittingAppeal ? 'Enviando...' : 'Enviar Contestação'}
                  </button>
                  
                  <button
                    onClick={() => setShowAppealForm(false)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Action Buttons */
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowAppealForm(true)}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contestar Decisão</span>
              </button>
              
              <button
                onClick={() => onViewPolicy?.(violation.policySection)}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Ver Política Completa</span>
              </button>
              
              <button
                onClick={onClose}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                <span>Entendi</span>
              </button>
            </div>
          )}

          {/* Help Text */}
          <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <ExternalLink className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <h4 className="font-medium text-white text-sm">
                  Precisa de Ajuda?
                </h4>
                <p className="text-gray-300 text-xs mt-1">
                  Se você tem dúvidas sobre nossas políticas ou precisa de esclarecimentos, 
                  entre em contato conosco em suporte@portales.com ou visite nossa seção de FAQ.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ViolationAlert

