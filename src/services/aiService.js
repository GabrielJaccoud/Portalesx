import OpenAI from 'openai';
import aiCache from '../utils/aiCache.js';

// Configurar OpenAI
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Permitir uso no browser (apenas para desenvolvimento)
});

export class AIService {
  
  /**
   * Analisa uma imagem e extrai informações relevantes
   * @param {string} imageUrl - URL da imagem para análise
   * @param {string} analysisType - Tipo de análise ('description', 'artwork', 'objects', 'emotions')
   * @returns {Promise<Object>} Resultado da análise
   */
  static async analyzeImage(imageUrl, analysisType = 'artwork') {
    try {
      // Verificar cache primeiro
      const cached = aiCache.get(imageUrl, analysisType);
      if (cached) {
        return cached;
      }

      const prompts = {
        description: `Analise esta imagem e forneça uma descrição detalhada em português brasileiro. 
        Inclua cores, composição, estilo e elementos visuais principais.`,
        
        artwork: `Analise esta obra de arte e forneça as seguintes informações em português brasileiro:
        1. Estilo artístico (ex: realismo, impressionismo, abstrato)
        2. Período histórico estimado
        3. Técnica utilizada (ex: óleo sobre tela, aquarela, digital)
        4. Elementos compositivos principais
        5. Paleta de cores dominante
        6. Emoções ou sentimentos transmitidos
        7. Possíveis influências ou movimentos artísticos
        8. Sugestões de tags para categorização
        
        Formate a resposta como JSON com as chaves: style, period, technique, composition, colors, emotions, influences, tags`,
        
        objects: `Identifique e liste todos os objetos, pessoas, animais e elementos visíveis nesta imagem.
        Formate como JSON com array de objetos contendo: name, confidence, position (se possível).`,
        
        emotions: `Analise as emoções e sentimentos transmitidos por esta imagem.
        Considere cores, composição, expressões faciais (se houver) e atmosfera geral.
        Formate como JSON com: primary_emotion, secondary_emotions (array), mood, atmosphere.`,
        
        portal_suggestions: `Esta imagem será transformada em um portal digital interativo. 
        Sugira elementos de realidade aumentada que poderiam ser adicionados:
        1. Animações possíveis
        2. Efeitos visuais
        3. Interações do usuário
        4. Elementos 3D que poderiam emergir
        5. Sons ou música ambiente
        6. Narrativa ou história
        
        Formate como JSON com as chaves: animations, effects, interactions, elements_3d, audio, narrative`
      };

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompts[analysisType] || prompts.artwork
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      });

      const content = response.choices[0].message.content;
      
      // Tentar parsear como JSON se for um tipo estruturado
      let result;
      if (['artwork', 'objects', 'emotions', 'portal_suggestions'].includes(analysisType)) {
        try {
          result = {
            success: true,
            type: analysisType,
            data: JSON.parse(content),
            raw: content
          };
        } catch (parseError) {
          // Se não conseguir parsear, retornar como texto
          result = {
            success: true,
            type: analysisType,
            data: { description: content },
            raw: content
          };
        }
      } else {
        result = {
          success: true,
          type: analysisType,
          data: { description: content },
          raw: content
        };
      }

      // Salvar no cache
      aiCache.set(imageUrl, analysisType, result);
      
      return result;
      
    } catch (error) {
      console.error('Erro na análise de imagem:', error);
      return {
        success: false,
        error: error.message,
        type: analysisType
      };
    }
  }

  /**
   * Gera sugestões de título e descrição para um portal
   * @param {string} imageUrl - URL da imagem
   * @param {Object} analysisData - Dados da análise prévia (opcional)
   * @returns {Promise<Object>} Sugestões de título e descrição
   */
  static async generatePortalMetadata(imageUrl, analysisData = null) {
    try {
      let prompt = `Baseado nesta imagem, gere sugestões criativas para um portal digital interativo:

1. 3 opções de títulos chamativos e únicos
2. Uma descrição envolvente que desperte curiosidade
3. 5-8 tags relevantes para categorização
4. Uma frase de chamada (call-to-action) para atrair exploradores

Formate como JSON com as chaves: titles (array), description, tags (array), call_to_action`;

      if (analysisData) {
        prompt += `\n\nUse estas informações da análise prévia: ${JSON.stringify(analysisData)}`;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 800,
        temperature: 0.8
      });

      const content = response.choices[0].message.content;
      
      try {
        return {
          success: true,
          data: JSON.parse(content),
          raw: content
        };
      } catch (parseError) {
        return {
          success: false,
          error: 'Erro ao processar resposta da IA',
          raw: content
        };
      }
      
    } catch (error) {
      console.error('Erro ao gerar metadados:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Detecta se uma imagem contém arte ou elementos artísticos
   * @param {string} imageUrl - URL da imagem
   * @returns {Promise<Object>} Resultado da detecção
   */
  static async detectArtwork(imageUrl) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analise se esta imagem contém arte ou elementos artísticos. 
                Considere: pinturas, desenhos, esculturas, arte digital, grafite, instalações, etc.
                
                Responda em JSON com:
                - is_artwork: boolean
                - confidence: número de 0 a 1
                - art_type: tipo de arte detectada
                - reasoning: explicação da decisão
                - suitable_for_portal: boolean (se é adequada para um portal digital)`
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "low"
                }
              }
            ]
          }
        ],
        max_tokens: 300,
        temperature: 0.3
      });

      const content = response.choices[0].message.content;
      
      try {
        return {
          success: true,
          data: JSON.parse(content)
        };
      } catch (parseError) {
        return {
          success: false,
          error: 'Erro ao processar detecção',
          raw: content
        };
      }
      
    } catch (error) {
      console.error('Erro na detecção de arte:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Gera sugestões de efeitos de realidade aumentada
   * @param {string} imageUrl - URL da imagem
   * @param {Object} artworkData - Dados da análise da obra
   * @returns {Promise<Object>} Sugestões de AR
   */
  static async generateARSuggestions(imageUrl, artworkData = null) {
    try {
      let prompt = `Baseado nesta imagem, sugira efeitos criativos de realidade aumentada para um portal digital:

1. Animações que poderiam dar vida à imagem
2. Elementos 3D que poderiam emergir ou flutuar
3. Partículas ou efeitos visuais atmosféricos
4. Interações possíveis (toque, movimento, voz)
5. Transformações ou metamorfoses
6. Elementos de gamificação
7. Experiências sensoriais (sons, vibrações)

Seja criativo e inovador! Formate como JSON com arrays para cada categoria.`;

      if (artworkData) {
        prompt += `\n\nConsidere estas características da obra: ${JSON.stringify(artworkData)}`;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                  detail: "high"
                }
              }
            ]
          }
        ],
        max_tokens: 1200,
        temperature: 0.9
      });

      const content = response.choices[0].message.content;
      
      try {
        return {
          success: true,
          data: JSON.parse(content),
          raw: content
        };
      } catch (parseError) {
        return {
          success: false,
          error: 'Erro ao processar sugestões de AR',
          raw: content
        };
      }
      
    } catch (error) {
      console.error('Erro ao gerar sugestões de AR:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default AIService;

