import React, { useState } from 'react'
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Shield, 
  FileText, 
  AlertTriangle,
  MessageCircle,
  ExternalLink,
  ArrowLeft
} from 'lucide-react'

const HelpCenter = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [expandedFAQ, setExpandedFAQ] = useState(null)

  const categories = [
    { id: 'all', name: 'Todas', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'policies', name: 'Políticas', icon: <Shield className="w-4 h-4" /> },
    { id: 'content', name: 'Conteúdo', icon: <FileText className="w-4 h-4" /> },
    { id: 'safety', name: 'Segurança', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'technical', name: 'Técnico', icon: <MessageCircle className="w-4 h-4" /> }
  ]

  const faqData = [
    {
      id: 1,
      category: 'policies',
      question: 'Quais tipos de conteúdo são proibidos no PORTALES?',
      answer: `São proibidos conteúdos que incluam:
      
      • Discurso de ódio, discriminação ou assédio
      • Conteúdo sexual explícito ou pornográfico
      • Material que incentive atividades ilegais ou perigosas
      • Informações pessoais de terceiros sem consentimento
      • Conteúdo que viole direitos autorais
      • Deepfakes sem consentimento claro
      • Portais que direcionem usuários a locais perigosos
      
      Para mais detalhes, consulte nossa Política de Conteúdo completa.`,
      tags: ['conteúdo proibido', 'políticas', 'regras']
    },
    {
      id: 2,
      category: 'content',
      question: 'Como posso garantir que meu conteúdo está em conformidade?',
      answer: `Para garantir conformidade:
      
      1. **Verifique a propriedade**: Use apenas conteúdo próprio ou licenciado
      2. **Revise as diretrizes**: Leia nossas políticas antes de publicar
      3. **Use o validador**: Nosso sistema verifica automaticamente
      4. **Marque as confirmações**: Aceite os termos ao publicar
      5. **Mantenha-se atualizado**: Acompanhe mudanças nas políticas
      
      O sistema PORTALES inclui validação automática para ajudar você.`,
      tags: ['conformidade', 'validação', 'publicação']
    },
    {
      id: 3,
      category: 'safety',
      question: 'Quais cuidados devo ter com portais geolocalizados?',
      answer: `Para portais com geolocalização:
      
      **Segurança Física:**
      • Evite áreas de tráfego intenso ou perigosas
      • Não use propriedades privadas sem permissão
      • Considere horários de funcionamento de locais públicos
      • Verifique acessibilidade para pessoas com deficiência
      
      **Responsabilidade Legal:**
      • Você é responsável pela segurança dos usuários
      • Mantenha informações de localização atualizadas
      • Remova portais se o local se tornar inseguro
      
      **Boas Práticas:**
      • Teste o local pessoalmente antes de publicar
      • Inclua instruções claras de segurança
      • Monitore feedback dos usuários`,
      tags: ['geolocalização', 'segurança', 'AR', 'responsabilidade']
    },
    {
      id: 4,
      category: 'policies',
      question: 'O que acontece se meu conteúdo violar as políticas?',
      answer: `Processo de moderação:
      
      **1. Detecção:**
      • Análise automática por IA
      • Revisão por moderadores humanos
      • Denúncias da comunidade
      
      **2. Ações Possíveis:**
      • Aviso e solicitação de correção
      • Remoção temporária do conteúdo
      • Suspensão da conta (casos graves)
      • Banimento permanente (violações críticas)
      
      **3. Direito de Contestação:**
      • Você pode contestar qualquer decisão
      • Processo de recurso em até 48 horas
      • Revisão por equipe especializada
      
      **4. Prevenção:**
      • Use nosso validador de políticas
      • Leia as diretrizes regularmente
      • Entre em contato se tiver dúvidas`,
      tags: ['violação', 'moderação', 'contestação', 'punição']
    },
    {
      id: 5,
      category: 'technical',
      question: 'Como funciona o sistema de IA para análise de conteúdo?',
      answer: `Nossa IA analisa:
      
      **Conteúdo Visual:**
      • Detecção de objetos e pessoas
      • Análise de contexto artístico
      • Identificação de conteúdo inadequado
      • Verificação de direitos autorais
      
      **Geração de Metadados:**
      • Títulos sugeridos automaticamente
      • Descrições baseadas no conteúdo
      • Tags relevantes para categorização
      • Sugestões de efeitos AR
      
      **Moderação Automática:**
      • Pré-filtragem de conteúdo
      • Detecção de violações de política
      • Alertas para revisão manual
      
      **Privacidade:**
      • Dados processados de forma segura
      • Não armazenamos imagens desnecessariamente
      • Conformidade com LGPD/GDPR`,
      tags: ['IA', 'análise', 'automação', 'privacidade']
    },
    {
      id: 6,
      category: 'content',
      question: 'Posso usar imagens encontradas na internet?',
      answer: `**Regra Geral: NÃO**, a menos que:
      
      **Permitido:**
      • Imagens de domínio público
      • Creative Commons com atribuição adequada
      • Suas próprias criações
      • Conteúdo licenciado para uso comercial
      • Imagens com permissão explícita do autor
      
      **Proibido:**
      • Imagens protegidas por direitos autorais
      • Fotos de pessoas sem consentimento
      • Logos e marcas registradas
      • Conteúdo de redes sociais de terceiros
      
      **Como Verificar:**
      • Use ferramentas de busca reversa
      • Verifique licenças Creative Commons
      • Consulte bancos de imagens gratuitas
      • Quando em dúvida, não use
      
      **Alternativas Seguras:**
      • Unsplash, Pexels, Pixabay
      • Suas próprias fotografias
      • Ilustrações criadas por você
      • IA generativa (com cuidado ético)`,
      tags: ['direitos autorais', 'imagens', 'licenças', 'copyright']
    },
    {
      id: 7,
      category: 'safety',
      question: 'Como denunciar conteúdo inadequado?',
      answer: `Para denunciar conteúdo:
      
      **No Portal:**
      • Clique no ícone de denúncia (⚠️)
      • Selecione o tipo de violação
      • Descreva o problema detalhadamente
      • Envie evidências se possível
      
      **Tipos de Denúncia:**
      • Conteúdo ofensivo ou inadequado
      • Violação de direitos autorais
      • Informações pessoais expostas
      • Localização perigosa
      • Spam ou conteúdo enganoso
      
      **Processo:**
      • Análise em até 24 horas
      • Notificação sobre ação tomada
      • Anonimato garantido
      • Acompanhamento do status
      
      **Emergências:**
      • Para situações urgentes: suporte@portales.com
      • Ameaças diretas: contate autoridades locais`,
      tags: ['denúncia', 'moderação', 'segurança', 'comunidade']
    },
    {
      id: 8,
      category: 'policies',
      question: 'As políticas podem mudar? Como serei notificado?',
      answer: `**Sim, as políticas podem ser atualizadas:**
      
      **Motivos para Mudanças:**
      • Novas tecnologias (AR, IA)
      • Mudanças na legislação
      • Feedback da comunidade
      • Melhoria da segurança
      
      **Como Você Será Notificado:**
      • Notificação no app (sino 🔔)
      • Email para mudanças importantes
      • Banner na tela inicial
      • Aviso ao fazer login
      
      **Período de Adaptação:**
      • 30 dias para mudanças menores
      • 60 dias para mudanças significativas
      • Suporte durante a transição
      
      **Seu Direito:**
      • Revisar mudanças antes da implementação
      • Fazer perguntas e dar feedback
      • Contestar políticas inadequadas
      • Parar de usar o serviço se discordar`,
      tags: ['atualizações', 'notificações', 'mudanças', 'direitos']
    }
  ]

  const filteredFAQs = faqData.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory
    const matchesSearch = searchTerm === '' || 
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    
    return matchesCategory && matchesSearch
  })

  const toggleFAQ = (faqId) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-b border-purple-500/20">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold">Central de Ajuda</h1>
              <p className="text-gray-400">Encontre respostas sobre políticas e uso do PORTALES</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por políticas, segurança, conteúdo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold mb-4">Categorias</h2>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors text-left ${
                    selectedCategory === category.id
                      ? 'bg-purple-500/20 border border-purple-500/40 text-white'
                      : 'bg-gray-800/50 hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  {category.icon}
                  <span className="text-sm font-medium">{category.name}</span>
                </button>
              ))}
            </div>

            {/* Quick Links */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Links Úteis</h3>
              <div className="space-y-2">
                <a
                  href="#"
                  className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Política de Conteúdo Completa</span>
                </a>
                <a
                  href="#"
                  className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Termos de Uso</span>
                </a>
                <a
                  href="#"
                  className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Política de Privacidade</span>
                </a>
                <a
                  href="mailto:suporte@portales.com"
                  className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contatar Suporte</span>
                </a>
              </div>
            </div>
          </div>

          {/* Main Content - FAQ */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">
                Perguntas Frequentes
                {filteredFAQs.length > 0 && (
                  <span className="text-gray-400 text-sm ml-2">
                    ({filteredFAQs.length} {filteredFAQs.length === 1 ? 'resultado' : 'resultados'})
                  </span>
                )}
              </h2>
            </div>

            {filteredFAQs.length === 0 ? (
              <div className="text-center py-12">
                <HelpCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-400 mb-2">
                  Nenhum resultado encontrado
                </h3>
                <p className="text-gray-500">
                  Tente ajustar sua busca ou selecionar uma categoria diferente.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFAQs.map((faq) => (
                  <div
                    key={faq.id}
                    className="bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() => toggleFAQ(faq.id)}
                      className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-800/70 transition-colors"
                    >
                      <h3 className="font-medium text-white pr-4">
                        {faq.question}
                      </h3>
                      {expandedFAQ === faq.id ? (
                        <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      )}
                    </button>
                    
                    {expandedFAQ === faq.id && (
                      <div className="px-4 pb-4 border-t border-gray-700/50">
                        <div className="pt-4">
                          <div className="prose prose-invert max-w-none">
                            <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                              {faq.answer}
                            </div>
                          </div>
                          
                          {/* Tags */}
                          <div className="flex flex-wrap gap-2 mt-4">
                            {faq.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Contact Support */}
            <div className="mt-12 p-6 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/30 rounded-lg">
              <div className="flex items-start space-x-4">
                <MessageCircle className="w-6 h-6 text-purple-400 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Não encontrou sua resposta?
                  </h3>
                  <p className="text-gray-300 text-sm mb-4">
                    Nossa equipe de suporte está pronta para ajudar você com qualquer dúvida 
                    sobre políticas, segurança ou uso da plataforma.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href="mailto:suporte@portales.com"
                      className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Contatar Suporte</span>
                    </a>
                    <button className="inline-flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium">
                      <HelpCircle className="w-4 h-4" />
                      <span>Chat ao Vivo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HelpCenter

