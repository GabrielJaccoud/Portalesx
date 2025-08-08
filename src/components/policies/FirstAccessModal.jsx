import React, { useState, useEffect } from 'react'
import { X, FileText, Shield, AlertTriangle, CheckCircle } from 'lucide-react'

const FirstAccessModal = ({ isOpen, onAccept, onClose }) => {
  const [hasAccepted, setHasAccepted] = useState(false)
  const [showFullTerms, setShowFullTerms] = useState(false)

  useEffect(() => {
    // Verificar se o usuário já aceitou os termos
    const termsAccepted = localStorage.getItem('portales_terms_accepted')
    if (termsAccepted) {
      setHasAccepted(true)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('portales_terms_accepted', 'true')
    localStorage.setItem('portales_terms_date', new Date().toISOString())
    setHasAccepted(true)
    onAccept()
  }

  const simplifiedPolicies = [
    {
      icon: <Shield className="w-5 h-5 text-purple-400" />,
      title: "Respeite as Regras",
      description: "Crie portais legais, seguros e respeitosos. Nada de ódio, violência, ilegalidade ou conteúdo adulto explícito."
    },
    {
      icon: <FileText className="w-5 h-5 text-blue-400" />,
      title: "Seja Dono ou Tenha Permissão",
      description: "Só publique o que é seu ou licenciado."
    },
    {
      icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
      title: "Segurança Primeiro",
      description: "Nada de links perigosos, invasão de privacidade ou riscos físicos em AR. Evite áreas de trânsito, locais restritos ou perigosos."
    },
    {
      icon: <Shield className="w-5 h-5 text-green-400" />,
      title: "Geolocalização com Cuidado",
      description: "Não direcione usuários a locais perigosos ou restritos."
    },
    {
      icon: <CheckCircle className="w-5 h-5 text-indigo-400" />,
      title: "IA e AR com Responsabilidade",
      description: "Use nossas ferramentas de forma ética e consciente. Deepfakes só com consentimento claro."
    }
  ]

  if (!isOpen || hasAccepted) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900/95 border border-purple-500/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-purple-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Bem-vindo ao PORTALES</h2>
                <p className="text-gray-400 text-sm">Políticas de Conteúdo e Uso</p>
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
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {!showFullTerms ? (
            <>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-2">
                  📌 Resumo das Políticas de Conteúdo
                </h3>
                <p className="text-gray-300 text-sm">
                  Para garantir uma experiência segura e respeitosa para todos, siga estas diretrizes essenciais:
                </p>
              </div>

              <div className="space-y-4 mb-6">
                {simplifiedPolicies.map((policy, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                    {policy.icon}
                    <div>
                      <h4 className="font-medium text-white text-sm">{policy.title}</h4>
                      <p className="text-gray-400 text-xs mt-1">{policy.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-white text-sm">Marketplace Justo</h4>
                    <p className="text-gray-300 text-xs mt-1">
                      Venda e compre só dentro do app. Pagamentos seguros.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <Shield className="w-5 h-5 text-blue-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-white text-sm">Moderação e Contestação</h4>
                    <p className="text-gray-300 text-xs mt-1">
                      Podemos moderar conteúdos que violem as regras. Você pode contestar a remoção.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/30 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <div>
                    <h4 className="font-medium text-white text-sm">Continuar = Concordar</h4>
                    <p className="text-gray-300 text-xs mt-1">
                      Ao usar o PORTALES, você aceita estas regras.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="prose prose-invert max-w-none">
              <h3 className="text-lg font-semibold text-white mb-4">Termos Completos de Uso</h3>
              <div className="text-sm text-gray-300 space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <h4 className="font-medium text-white">1. Princípios Gerais</h4>
                  <p>O PORTALES é um ecossistema interativo que integra Realidade Aumentada (AR), Inteligência Artificial (IA) e um Marketplace de Experiências Digitais. Nosso objetivo é oferecer um ambiente seguro, criativo, inclusivo e respeitoso.</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-white">2. Conteúdos Proibidos</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Discurso de ódio, discriminação, assédio ou incitação à violência</li>
                    <li>Conteúdo sexual explícito ou pornográfico</li>
                    <li>Material que incentive atividades ilegais ou perigosas</li>
                    <li>Informações pessoais de terceiros sem consentimento</li>
                    <li>Conteúdo enganoso ou que viole direitos autorais</li>
                    <li>Deepfakes sem consentimento claro</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-white">3. Segurança em AR</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Proibido criar experiências que causem distração em áreas de tráfego</li>
                    <li>Uso em propriedades privadas requer permissão</li>
                    <li>Portais geolocalizados devem respeitar limites seguros</li>
                    <li>Declaração clara sobre coleta de dados visuais/espaciais</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-white">4. Propriedade Intelectual</h4>
                  <p>O conteúdo criado permanece de sua propriedade. Ao publicar, você concede ao PORTALES uma licença para exibir e distribuir o conteúdo na plataforma.</p>
                </div>

                <div>
                  <h4 className="font-medium text-white">5. Limitação de Responsabilidade</h4>
                  <p>O PORTALES não se responsabiliza por acidentes físicos, danos materiais ou lesões resultantes do uso inadequado de experiências AR criadas por terceiros.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-purple-500/20 bg-gray-900/50">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
            <button
              onClick={() => setShowFullTerms(!showFullTerms)}
              className="text-purple-400 hover:text-purple-300 text-sm underline transition-colors"
            >
              {showFullTerms ? 'Ver Resumo' : 'Ler Termos Completos'}
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleAccept}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-200 text-sm font-medium"
              >
                Li e Concordo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FirstAccessModal

