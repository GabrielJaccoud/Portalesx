import React, { useState } from 'react'
import { CheckCircle, AlertTriangle, Info, Shield, MapPin, Camera } from 'lucide-react'

const ContentPolicyValidator = ({ 
  portalData, 
  onValidationChange, 
  showValidation = true 
}) => {
  const [acceptedPolicies, setAcceptedPolicies] = useState({
    contentOwnership: false,
    safetyGuidelines: false,
    geolocationSafety: false,
    aiEthics: false
  })

  const [showTooltips, setShowTooltips] = useState({})

  const policyChecks = [
    {
      id: 'contentOwnership',
      title: 'Conteúdo Próprio ou Licenciado',
      description: 'Confirmo que sou o proprietário deste conteúdo ou possuo licença para uso',
      icon: <Shield className="w-4 h-4" />,
      tooltip: 'Você deve ser o criador original da obra ou ter permissão explícita para usar este conteúdo. Violações de direitos autorais podem resultar na remoção do portal.',
      required: true,
      color: 'blue'
    },
    {
      id: 'safetyGuidelines',
      title: 'Diretrizes de Segurança',
      description: 'Este portal não contém conteúdo ofensivo, perigoso ou inadequado',
      icon: <AlertTriangle className="w-4 h-4" />,
      tooltip: 'Evite conteúdo com violência, ódio, discriminação, nudez explícita ou que possa causar danos físicos ou psicológicos.',
      required: true,
      color: 'yellow'
    },
    {
      id: 'geolocationSafety',
      title: 'Segurança de Localização',
      description: 'Se usar geolocalização, confirmo que é um local seguro e acessível',
      icon: <MapPin className="w-4 h-4" />,
      tooltip: 'Não direcione usuários para áreas de tráfego intenso, propriedades privadas sem permissão, locais perigosos ou restritos.',
      required: portalData?.hasGeolocation || false,
      color: 'green'
    },
    {
      id: 'aiEthics',
      title: 'Uso Ético de IA',
      description: 'Uso responsável das ferramentas de IA, sem criar conteúdo enganoso',
      icon: <Camera className="w-4 h-4" />,
      tooltip: 'Deepfakes ou conteúdo gerado por IA que simule pessoas reais deve ter consentimento claro e ser identificado como tal.',
      required: portalData?.usesAI || false,
      color: 'purple'
    }
  ]

  const handlePolicyChange = (policyId, checked) => {
    const newAcceptedPolicies = {
      ...acceptedPolicies,
      [policyId]: checked
    }
    setAcceptedPolicies(newAcceptedPolicies)

    // Verificar se todas as políticas obrigatórias foram aceitas
    const requiredPolicies = policyChecks.filter(policy => policy.required)
    const allRequiredAccepted = requiredPolicies.every(policy => 
      newAcceptedPolicies[policy.id]
    )

    onValidationChange?.(allRequiredAccepted, newAcceptedPolicies)
  }

  const toggleTooltip = (policyId) => {
    setShowTooltips(prev => ({
      ...prev,
      [policyId]: !prev[policyId]
    }))
  }

  const getColorClasses = (color, isChecked) => {
    const colors = {
      blue: isChecked ? 'border-blue-500 bg-blue-500/10' : 'border-blue-500/30',
      yellow: isChecked ? 'border-yellow-500 bg-yellow-500/10' : 'border-yellow-500/30',
      green: isChecked ? 'border-green-500 bg-green-500/10' : 'border-green-500/30',
      purple: isChecked ? 'border-purple-500 bg-purple-500/10' : 'border-purple-500/30'
    }
    return colors[color] || colors.blue
  }

  const getIconColor = (color) => {
    const colors = {
      blue: 'text-blue-400',
      yellow: 'text-yellow-400',
      green: 'text-green-400',
      purple: 'text-purple-400'
    }
    return colors[color] || colors.blue
  }

  if (!showValidation) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <Shield className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-semibold text-white">
          Verificação de Políticas de Conteúdo
        </h3>
      </div>

      <div className="space-y-3">
        {policyChecks.map((policy) => {
          if (!policy.required) return null
          
          const isChecked = acceptedPolicies[policy.id]
          const showTooltip = showTooltips[policy.id]

          return (
            <div key={policy.id} className="relative">
              <div className={`p-4 rounded-lg border transition-all duration-200 ${
                getColorClasses(policy.color, isChecked)
              }`}>
                <div className="flex items-start space-x-3">
                  <div className="flex items-center space-x-3 flex-1">
                    <input
                      type="checkbox"
                      id={policy.id}
                      checked={isChecked}
                      onChange={(e) => handlePolicyChange(policy.id, e.target.checked)}
                      className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500 focus:ring-2"
                    />
                    
                    <div className={getIconColor(policy.color)}>
                      {policy.icon}
                    </div>
                    
                    <div className="flex-1">
                      <label 
                        htmlFor={policy.id}
                        className="text-white font-medium text-sm cursor-pointer"
                      >
                        {policy.title}
                      </label>
                      <p className="text-gray-400 text-xs mt-1">
                        {policy.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTooltip(policy.id)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>

                {/* Tooltip */}
                {showTooltip && (
                  <div className="mt-3 p-3 bg-gray-800/80 border border-gray-600 rounded-lg">
                    <p className="text-gray-300 text-xs leading-relaxed">
                      {policy.tooltip}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Resumo de validação */}
      <div className="mt-6 p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
        <div className="flex items-start space-x-3">
          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
          <div>
            <h4 className="text-white font-medium text-sm">
              Compromisso com a Comunidade
            </h4>
            <p className="text-gray-400 text-xs mt-1">
              Ao marcar essas opções, você confirma que leu e concorda em seguir nossas 
              políticas de conteúdo. Isso ajuda a manter o PORTALES seguro e respeitoso 
              para todos os usuários.
            </p>
          </div>
        </div>
      </div>

      {/* Aviso especial para AR geolocalizada */}
      {portalData?.hasGeolocation && (
        <div className="mt-4 p-4 bg-yellow-900/30 border border-yellow-500/30 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div>
              <h4 className="text-white font-medium text-sm">
                ⚠️ Portal com Geolocalização
              </h4>
              <p className="text-gray-300 text-xs mt-1">
                <strong>Responsabilidade e Segurança:</strong> Este portal direcionará usuários 
                para uma localização específica. Certifique-se de que é um local seguro, 
                acessível e que você tem permissão para direcionar pessoas até lá.
              </p>
              <ul className="text-gray-400 text-xs mt-2 space-y-1">
                <li>• Evite áreas de tráfego intenso ou perigosas</li>
                <li>• Não use propriedades privadas sem permissão</li>
                <li>• Considere horários de funcionamento de locais públicos</li>
                <li>• Verifique acessibilidade para pessoas com deficiência</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ContentPolicyValidator

