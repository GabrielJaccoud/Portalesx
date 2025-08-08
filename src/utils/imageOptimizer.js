/**
 * Utilitário para otimização de imagens no PORTALES
 * Inclui compressão, redimensionamento e lazy loading
 */

export class ImageOptimizer {
  
  /**
   * Comprime uma imagem mantendo qualidade aceitável
   * @param {File} file - Arquivo de imagem
   * @param {Object} options - Opções de compressão
   * @returns {Promise<File>} Imagem comprimida
   */
  static async compressImage(file, options = {}) {
    const {
      maxWidth = 1920,
      maxHeight = 1080,
      quality = 0.8,
      format = 'image/jpeg'
    } = options;

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calcular dimensões mantendo aspect ratio
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        // Desenhar imagem redimensionada
        ctx.drawImage(img, 0, 0, width, height);

        // Converter para blob
        canvas.toBlob((blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: format,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } else {
            reject(new Error('Falha na compressão da imagem'));
          }
        }, format, quality);
      };

      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Gera múltiplas versões de uma imagem (thumbnails, medium, large)
   * @param {File} file - Arquivo original
   * @returns {Promise<Object>} Objeto com diferentes versões
   */
  static async generateImageVersions(file) {
    try {
      const versions = {};

      // Thumbnail (300x300)
      versions.thumbnail = await this.compressImage(file, {
        maxWidth: 300,
        maxHeight: 300,
        quality: 0.7
      });

      // Medium (800x600)
      versions.medium = await this.compressImage(file, {
        maxWidth: 800,
        maxHeight: 600,
        quality: 0.8
      });

      // Large (1920x1080)
      versions.large = await this.compressImage(file, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.85
      });

      // Original (apenas se for muito grande)
      const originalSize = file.size / (1024 * 1024); // MB
      if (originalSize > 5) {
        versions.original = await this.compressImage(file, {
          maxWidth: 2560,
          maxHeight: 1440,
          quality: 0.9
        });
      } else {
        versions.original = file;
      }

      return {
        success: true,
        versions,
        originalSize: file.size,
        compressedSizes: {
          thumbnail: versions.thumbnail.size,
          medium: versions.medium.size,
          large: versions.large.size,
          original: versions.original.size
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Converte imagem para WebP se suportado pelo browser
   * @param {File} file - Arquivo de imagem
   * @returns {Promise<File>} Imagem em WebP ou formato original
   */
  static async convertToWebP(file) {
    // Verificar suporte a WebP
    if (!this.supportsWebP()) {
      return file;
    }

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            const webpFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
              type: 'image/webp',
              lastModified: Date.now()
            });
            resolve(webpFile);
          } else {
            resolve(file); // Fallback para formato original
          }
        }, 'image/webp', 0.8);
      };

      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Verifica se o browser suporta WebP
   * @returns {boolean} Suporte a WebP
   */
  static supportsWebP() {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  }

  /**
   * Gera placeholder blur para lazy loading
   * @param {File} file - Arquivo de imagem
   * @returns {Promise<string>} Data URL do placeholder
   */
  static async generateBlurPlaceholder(file) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Criar versão muito pequena (20x20)
        canvas.width = 20;
        canvas.height = 20;
        
        // Aplicar blur
        ctx.filter = 'blur(2px)';
        ctx.drawImage(img, 0, 0, 20, 20);

        const placeholder = canvas.toDataURL('image/jpeg', 0.1);
        resolve(placeholder);
      };

      img.onerror = () => reject(new Error('Erro ao gerar placeholder'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Calcula hash da imagem para detecção de duplicatas
   * @param {File} file - Arquivo de imagem
   * @returns {Promise<string>} Hash da imagem
   */
  static async calculateImageHash(file) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Reduzir para 8x8 para hash simples
        canvas.width = 8;
        canvas.height = 8;
        ctx.drawImage(img, 0, 0, 8, 8);

        const imageData = ctx.getImageData(0, 0, 8, 8);
        const data = imageData.data;
        
        // Calcular hash simples baseado em luminância
        let hash = '';
        for (let i = 0; i < data.length; i += 4) {
          const luminance = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          hash += luminance.toString(16).padStart(2, '0');
        }

        resolve(hash);
      };

      img.onerror = () => reject(new Error('Erro ao calcular hash'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Valida se o arquivo é uma imagem válida
   * @param {File} file - Arquivo para validar
   * @returns {Promise<Object>} Resultado da validação
   */
  static async validateImage(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 50 * 1024 * 1024; // 50MB
    const minSize = 1024; // 1KB

    // Verificações básicas
    if (!validTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Tipo de arquivo não suportado. Use JPEG, PNG, WebP ou GIF.'
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'Arquivo muito grande. Máximo 50MB.'
      };
    }

    if (file.size < minSize) {
      return {
        valid: false,
        error: 'Arquivo muito pequeno. Mínimo 1KB.'
      };
    }

    // Verificar se é realmente uma imagem
    try {
      await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          if (img.width < 50 || img.height < 50) {
            reject(new Error('Imagem muito pequena. Mínimo 50x50 pixels.'));
          } else if (img.width > 10000 || img.height > 10000) {
            reject(new Error('Imagem muito grande. Máximo 10000x10000 pixels.'));
          } else {
            resolve();
          }
        };
        img.onerror = () => reject(new Error('Arquivo corrompido ou inválido.'));
        img.src = URL.createObjectURL(file);
      });

      return {
        valid: true,
        metadata: {
          type: file.type,
          size: file.size,
          name: file.name
        }
      };

    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Otimiza imagem para upload
   * @param {File} file - Arquivo original
   * @param {Object} options - Opções de otimização
   * @returns {Promise<Object>} Resultado da otimização
   */
  static async optimizeForUpload(file, options = {}) {
    try {
      // Validar imagem
      const validation = await this.validateImage(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // Gerar versões otimizadas
      const versions = await this.generateImageVersions(file);
      if (!versions.success) {
        throw new Error(versions.error);
      }

      // Gerar placeholder blur
      const placeholder = await this.generateBlurPlaceholder(file);

      // Calcular hash para detecção de duplicatas
      const hash = await this.calculateImageHash(file);

      return {
        success: true,
        optimized: versions.versions,
        placeholder,
        hash,
        metadata: {
          originalSize: file.size,
          compressedSizes: versions.compressedSizes,
          compressionRatio: (file.size - versions.versions.large.size) / file.size,
          format: file.type
        }
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

/**
 * Hook React para otimização de imagens
 */
export function useImageOptimizer() {
  const optimizeImage = async (file, options = {}) => {
    return await ImageOptimizer.optimizeForUpload(file, options);
  };

  const compressImage = async (file, options = {}) => {
    return await ImageOptimizer.compressImage(file, options);
  };

  const validateImage = async (file) => {
    return await ImageOptimizer.validateImage(file);
  };

  return {
    optimizeImage,
    compressImage,
    validateImage
  };
}

export default ImageOptimizer;

