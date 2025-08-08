import React, { useState } from 'react'
import { FileText, Shield, HelpCircle, X, ExternalLink } from 'lucide-react'

const PoliciesMenu = ({ isOpen, onClose }) => {
  const [selectedPolicy, setSelectedPolicy] = useState(null)

  const policyItems = [
    {
      id: 'content-policy',
      title: 'Política de Conteúdo',
      icon: <Shield className="w-5 h-5" />,
      description: 'Diretrizes para criação e publicação de portais',
      content: `
        📌 Respeite as Regras – Crie portais legais, seguros e respeitosos.
        Nada de ódio, violência, ilegalidade ou conteúdo adulto explícito.

        📌 Seja Dono ou Tenha Permissão – Só publique o que é seu ou licenciado.

        📌 Segurança Primeiro – Nada de links perigosos, invasão de privacidade ou riscos físicos em AR.
        Evite áreas de trânsito, locais restritos ou perigosos.

        📌 Geolocalização com Cuidado – Não direcione usuários a locais perigosos ou restritos.

        📌 IA e AR com Responsabilidade – Use nossas ferramentas de forma ética e consciente.
        Deepfakes só com consentimento claro.

        📌 Marketplace Justo – Venda e compre só dentro do app. Pagamentos seguros.

        📌 Podemos Moderar – Conteúdos podem ser removidos sem aviso se violarem as regras.
        Você pode contestar a remoção.

        📌 Continuar = Concordar – Ao usar o Portales, você aceita estas regras.
      `
    },
    {
      id: 'terms-of-use',
      title: 'Termos de Uso',
      icon: <FileText className="w-5 h-5" />,
      description: 'Condições gerais de uso da plataforma',
      content: `
        1. Aceitação dos Termos
        Ao utilizar o PORTALES, você declara estar ciente, compreender e concordar com estes Termos de Uso.

        2. Cadastro e Conta
        É necessário criar uma conta para publicar ou comercializar conteúdo.
        As informações fornecidas devem ser verdadeiras, precisas e atualizadas.

        3. Propriedade Intelectual
        O conteúdo criado pelo usuário permanece de sua propriedade.
        Ao publicar, você concede ao PORTALES uma licença para exibir e distribuir o conteúdo na plataforma.

        4. Uso de IA e AR
        A IA do PORTALES pode gerar tags, descrições e sugestões de melhoria.
        O uso da tecnologia AR deve respeitar a privacidade, segurança física e propriedade privada.

        5. Marketplace e Pagamentos
        Criadores podem monetizar conteúdos conforme as regras vigentes.
        Pagamentos são processados por parceiros autorizados.

        6. Limitação de Responsabilidade
        O PORTALES não se responsabiliza por acidentes físicos ou danos resultantes do uso inadequado de experiências AR.
      `
    },
    {
      id: 'privacy-policy',
      title: 'Política de Privacidade',
      icon: <Shield className="w-5 h-5" />,
      description: 'Como coletamos e protegemos seus dados',
      content: `
        1. Coleta de Dados
        Coletamos informações necessárias para o funcionamento da plataforma:
        - Dados de cadastro (nome, email)
        - Conteúdo criado (portais, avaliações)
        - Dados de uso (navegação, interações)

        2. Uso dos Dados
        Utilizamos seus dados para:
        - Fornecer e melhorar nossos serviços
        - Personalizar sua experiência
        - Comunicar atualizações importantes
        - Garantir segurança da plataforma

        3. Compartilhamento
        Não vendemos seus dados pessoais.
        Compartilhamos apenas quando necessário para:
        - Processamento de pagamentos
        - Cumprimento de obrigações legais
        - Proteção de direitos e segurança

        4. Seus Direitos
        Você pode:
        - Acessar seus dados pessoais
        - Corrigir informações incorretas
        - Solicitar exclusão de dados
        - Portabilidade de dados

        5. Segurança
        Implementamos medidas técnicas e organizacionais para proteger seus dados.
      `
    },
    {
      id: 'community-guidelines',
      title: 'Diretrizes da Comunidade',
      icon: <HelpCircle className="w-5 h-5" />,
      description: 'Como manter um ambiente respeitoso',
      content: `
        1. Respeito Mútuo
        - Trate todos os usuários com cortesia e respeito
        - Não tolere discriminação ou assédio
        - Valorize a diversidade de perspectivas

        2. Conteúdo Construtivo
        - Compartilhe feedback construtivo
        - Evite críticas destrutivas
        - Ajude outros usuários quando possível

        3. Originalidade
        - Publique apenas conteúdo original ou licenciado
        - Dê crédito adequado quando usar trabalhos de terceiros
        - Respeite direitos autorais

        4. Segurança
        - Não compartilhe informações pessoais
        - Reporte conteúdo inadequado
        - Mantenha suas credenciais seguras

        5. Colaboração
        - Participe de discussões de forma construtiva
        - Compartilhe conhecimento e experiências
        - Apoie outros criadores da comunidade
      `
    }
  ]

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900/95 border border-purple-500/30 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-purple-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Políticas e Termos</h2>
                <p className="text-gray-400 text-sm">Informações importantes sobre o uso do PORTALES</p>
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

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar */}
          <div className="w-1/3 border-r border-purple-500/20 p-4 overflow-y-auto">
            <div className="space-y-2">
              {policyItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedPolicy(item)}
                  className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                    selectedPolicy?.id === item.id
                      ? 'bg-purple-500/20 border border-purple-500/40'
                      : 'hover:bg-gray-800/50 border border-transparent'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`mt-0.5 ${
                      selectedPolicy?.id === item.id ? 'text-purple-400' : 'text-gray-400'
                    }`}>
                      {item.icon}
                    </div>
                    <div>
                      <h3 className={`font-medium text-sm ${
                        selectedPolicy?.id === item.id ? 'text-white' : 'text-gray-300'
                      }`}>
                        {item.title}
                      </h3>
                      <p className="text-gray-500 text-xs mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedPolicy ? (
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="text-purple-400">
                    {selectedPolicy.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedPolicy.title}
                  </h3>
                </div>
                
                <div className="prose prose-invert max-w-none">
                  <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                    {selectedPolicy.content}
                  </div>
                </div>

                 <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <ExternalLink className="w-5 h-5 text-blue-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-white text-sm">Precisa de Ajuda?</h4>
                      <p className="text-gray-300 text-xs mt-1">
                        Entre em contato conosco em suporte@portales.com, visite nossa Central de Ajuda 
                        ou consulte nossa seção de FAQ para dúvidas específicas sobre políticas.
                      </p>
                      <button
                        onClick={() => {
                          onClose()
                          // Aqui você pode navegar para a Central de Ajuda
                          console.log('Navegar para Central de Ajuda')
                        }}
                        className="mt-2 text-blue-400 hover:text-blue-300 text-xs underline"
                      >
                        Ir para Central de Ajuda →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Selecione uma Política
                </h3>
                <p className="text-gray-400 text-sm">
                  Escolha um item no menu lateral para visualizar o conteúdo completo.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-purple-500/20 bg-gray-900/50">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs">
              Última atualização: Janeiro 2024
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-200 text-sm font-medium"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PoliciesMenu

