/**
 * Sistema de cache para otimizar chamadas de IA no PORTALES
 * Reduz latência e custos das APIs de IA
 */

export class AICache {
  constructor() {
    this.cache = new Map();
    this.maxSize = 100; // Máximo de 100 análises em cache
    this.ttl = 24 * 60 * 60 * 1000; // 24 horas em milliseconds
    this.storageKey = 'portales_ai_cache';
    
    // Carregar cache do localStorage
    this.loadFromStorage();
    
    // Limpar cache expirado periodicamente
    this.startCleanupInterval();
  }

  /**
   * Gera chave única para cache baseada na imagem e tipo de análise
   * @param {string} imageUrl - URL da imagem
   * @param {string} analysisType - Tipo de análise
   * @param {Object} options - Opções adicionais
   * @returns {string} Chave do cache
   */
  generateCacheKey(imageUrl, analysisType, options = {}) {
    // Usar hash simples da URL + tipo + opções
    const data = JSON.stringify({ imageUrl, analysisType, options });
    return this.simpleHash(data);
  }

  /**
   * Hash simples para gerar chaves de cache
   * @param {string} str - String para hash
   * @returns {string} Hash
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Converter para 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Verifica se existe cache válido para uma análise
   * @param {string} imageUrl - URL da imagem
   * @param {string} analysisType - Tipo de análise
   * @param {Object} options - Opções adicionais
   * @returns {Object|null} Dados do cache ou null
   */
  get(imageUrl, analysisType, options = {}) {
    const key = this.generateCacheKey(imageUrl, analysisType, options);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // Verificar se não expirou
    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      this.saveToStorage();
      return null;
    }

    // Atualizar timestamp de último acesso
    cached.lastAccessed = Date.now();
    
    return {
      ...cached.data,
      fromCache: true,
      cachedAt: cached.timestamp
    };
  }

  /**
   * Armazena resultado de análise no cache
   * @param {string} imageUrl - URL da imagem
   * @param {string} analysisType - Tipo de análise
   * @param {Object} data - Dados da análise
   * @param {Object} options - Opções adicionais
   */
  set(imageUrl, analysisType, data, options = {}) {
    const key = this.generateCacheKey(imageUrl, analysisType, options);
    
    // Verificar limite de tamanho do cache
    if (this.cache.size >= this.maxSize) {
      this.evictOldest();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      lastAccessed: Date.now(),
      imageUrl,
      analysisType,
      options
    });

    this.saveToStorage();
  }

  /**
   * Remove entrada mais antiga do cache (LRU)
   */
  evictOldest() {
    let oldestKey = null;
    let oldestTime = Date.now();

    for (const [key, value] of this.cache.entries()) {
      if (value.lastAccessed < oldestTime) {
        oldestTime = value.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  /**
   * Limpa entradas expiradas do cache
   */
  cleanup() {
    const now = Date.now();
    const keysToDelete = [];

    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.ttl) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
    
    if (keysToDelete.length > 0) {
      this.saveToStorage();
    }
  }

  /**
   * Inicia limpeza automática do cache
   */
  startCleanupInterval() {
    // Limpar cache a cada hora
    setInterval(() => {
      this.cleanup();
    }, 60 * 60 * 1000);
  }

  /**
   * Salva cache no localStorage
   */
  saveToStorage() {
    try {
      const cacheData = Array.from(this.cache.entries());
      localStorage.setItem(this.storageKey, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Erro ao salvar cache no localStorage:', error);
    }
  }

  /**
   * Carrega cache do localStorage
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const cacheData = JSON.parse(stored);
        this.cache = new Map(cacheData);
        
        // Limpar entradas expiradas após carregar
        this.cleanup();
      }
    } catch (error) {
      console.warn('Erro ao carregar cache do localStorage:', error);
      this.cache = new Map();
    }
  }

  /**
   * Limpa todo o cache
   */
  clear() {
    this.cache.clear();
    localStorage.removeItem(this.storageKey);
  }

  /**
   * Obtém estatísticas do cache
   * @returns {Object} Estatísticas
   */
  getStats() {
    const now = Date.now();
    let totalSize = 0;
    let expiredCount = 0;

    for (const [key, value] of this.cache.entries()) {
      totalSize += JSON.stringify(value).length;
      if (now - value.timestamp > this.ttl) {
        expiredCount++;
      }
    }

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      totalSizeBytes: totalSize,
      expiredCount,
      hitRate: this.hitCount / (this.hitCount + this.missCount) || 0
    };
  }

  /**
   * Pré-carrega análises comuns para imagens
   * @param {Array} imageUrls - URLs das imagens
   * @param {Array} analysisTypes - Tipos de análise
   */
  async preloadAnalyses(imageUrls, analysisTypes = ['artwork', 'description']) {
    const { AIService } = await import('../services/aiService.js');
    
    for (const imageUrl of imageUrls) {
      for (const analysisType of analysisTypes) {
        // Verificar se já existe no cache
        if (!this.get(imageUrl, analysisType)) {
          try {
            // Fazer análise em background
            const result = await AIService.analyzeImage(imageUrl, analysisType);
            if (result.success) {
              this.set(imageUrl, analysisType, result);
            }
          } catch (error) {
            console.warn(`Erro no preload de ${analysisType} para ${imageUrl}:`, error);
          }
        }
      }
    }
  }
}

// Instância singleton do cache
const aiCache = new AICache();

/**
 * Hook React para usar cache de IA
 */
export function useAICache() {
  const getCached = (imageUrl, analysisType, options = {}) => {
    return aiCache.get(imageUrl, analysisType, options);
  };

  const setCached = (imageUrl, analysisType, data, options = {}) => {
    aiCache.set(imageUrl, analysisType, data, options);
  };

  const clearCache = () => {
    aiCache.clear();
  };

  const getCacheStats = () => {
    return aiCache.getStats();
  };

  const preloadAnalyses = async (imageUrls, analysisTypes) => {
    return await aiCache.preloadAnalyses(imageUrls, analysisTypes);
  };

  return {
    getCached,
    setCached,
    clearCache,
    getCacheStats,
    preloadAnalyses
  };
}

export default aiCache;

