import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

export class ARService {
  /**
   * Simula a detecção de um portal em uma imagem/frame da câmera.
   * Em um cenário real, isso envolveria modelos de ML/visão computacional.
   * Por enquanto, usaremos a IA para "decidir" se há um portal e gerar dados simulados.
   * @param {string} imageUrl - URL da imagem ou frame da câmera.
   * @returns {Promise<Object>} Objeto com isDetected, confidence, portalData (se detectado).
   */
  static async detectPortal(imageUrl) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analise esta imagem. Se você identificar algo que possa ser interpretado como um "portal" ou uma "passagem" para outro lugar (pode ser uma obra de arte abstrata, uma porta incomum, uma janela com uma vista surreal, um grafite, uma instalação, etc.), responda com um JSON. Caso contrário, responda com um JSON indicando que não foi detectado.

                Se detectado, inclua:
                - isDetected: true
                - confidence: um número de 0.7 a 0.9 (confiança na detecção)
                - portalName: um nome criativo para o portal
                - portalDescription: uma breve descrição do que o portal representa ou para onde ele pode levar
                - arElements: um array de 3-5 sugestões de elementos de realidade aumentada que poderiam aparecer ao ativar este portal (ex: partículas flutuantes, um objeto 3D emergindo, uma luz pulsante, um som ambiente, um glifo animado).

                Se não detectado, inclua:
                - isDetected: false
                - confidence: um número de 0.1 a 0.3
                - message: "Nenhum portal aparente detectado."

                Exemplo de JSON detectado:
                {
                  "isDetected": true,
                  "confidence": 0.85,
                  "portalName": "Portal da Floresta Encantada",
                  "portalDescription": "Uma passagem mística para um reino de fadas e criaturas mágicas, escondida entre as árvores.",
                  "arElements": ["partículas de luz cintilantes", "som de flauta etérea", "borboletas 3D voando", "névoa suave no chão"]
                }

                Exemplo de JSON não detectado:
                {
                  "isDetected": false,
                  "confidence": 0.2,
                  "message": "Nenhum portal aparente detectado."
                }

                Sua resposta deve ser APENAS o JSON.`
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
        max_tokens: 500,
        temperature: 0.7,
        response_format: { type: "json_object" }
      });

      const content = response?.choices?.[0]?.message?.content;
      if (!content) {
        console.error("Conteúdo da resposta da IA vazio ou inválido:", response);
        return { success: false, error: "Resposta da IA vazia ou inválida." };
      }
      try {
        const parsedContent = JSON.parse(content);
        return { success: true, data: parsedContent };
      } catch (parseError) {
        console.error("Erro ao parsear JSON da IA:", parseError, "Conteúdo bruto:", content);
        return { success: false, error: "Resposta da IA inválida." };
      }

    } catch (error) {
      console.error("Erro na detecção de portal com IA:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Simula a ativação de um portal e retorna o conteúdo AR.
   * Em um cenário real, isso buscaria dados de um backend.
   * @param {string} portalId - ID do portal a ser ativado.
   * @returns {Promise<Object>} Conteúdo AR associado ao portal.
   */
  static async activatePortal(portalId) {
    // Simulação de dados de portal
    const mockPortals = {
      "portal-123": {
        id: "portal-123",
        name: "Portal da Antiga Biblioteca",
        description: "Uma passagem para um mundo de conhecimento esquecido.",
        arContent: {
          animations: ["livros flutuando", "poeira mágica"],
          elements3D: ["globo terrestre antigo", "pena de escrever"],
          sounds: ["folhear de páginas", "sussurros antigos"]
        }
      },
      "portal-456": {
        id: "portal-456",
        name: "Portal do Jardim Zen",
        description: "Um refúgio de paz e tranquilidade.",
        arContent: {
          animations: ["flores desabrochando", "água corrente"],
          elements3D: ["pedras zen", "bonsai"],
          sounds: ["canto de pássaros", "som de cachoeira"]
        }
      }
    };

    return new Promise(resolve => {
      setTimeout(() => {
        const portal = mockPortals[portalId] || {
          id: portalId,
          name: "Portal Desconhecido",
          description: "Este portal leva a um lugar ainda não catalogado.",
          arContent: {
            animations: ["luzes piscando"],
            elements3D: [],
            sounds: ["som ambiente misterioso"]
          }
        };
        resolve({ success: true, data: portal });
      }, 1000);
    });
  }
}

export default ARService;


