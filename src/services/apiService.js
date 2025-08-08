const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

class APIService {
  /**
   * Fazer requisição HTTP genérica
   */
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // ===== USUÁRIOS =====
  
  /**
   * Criar um novo usuário
   */
  static async createUser(userData) {
    return this.request('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Obter usuário por ID
   */
  static async getUser(userId) {
    return this.request(`/api/users/${userId}`);
  }

  /**
   * Obter usuário por Firebase UID
   */
  static async getUserByFirebaseUID(firebaseUID) {
    return this.request(`/api/users/firebase/${firebaseUID}`);
  }

  /**
   * Atualizar dados do usuário
   */
  static async updateUser(userId, userData) {
    return this.request(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  /**
   * Obter portais criados por um usuário
   */
  static async getUserPortals(userId) {
    return this.request(`/api/users/${userId}/portals`);
  }

  /**
   * Obter estatísticas do usuário
   */
  static async getUserStats(userId) {
    return this.request(`/api/users/${userId}/stats`);
  }

  /**
   * Obter histórico de explorações do usuário
   */
  static async getUserExplorations(userId) {
    return this.request(`/api/users/${userId}/explorations`);
  }

  // ===== PORTAIS =====

  /**
   * Listar todos os portais públicos
   */
  static async getPortals() {
    return this.request('/api/portals');
  }

  /**
   * Criar um novo portal
   */
  static async createPortal(portalData) {
    return this.request('/api/portals', {
      method: 'POST',
      body: JSON.stringify(portalData),
    });
  }

  /**
   * Obter detalhes de um portal específico
   */
  static async getPortal(portalId) {
    return this.request(`/api/portals/${portalId}`);
  }

  /**
   * Buscar portais por localização ou tags
   */
  static async searchPortals(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/api/portals/search?${queryString}`);
  }

  /**
   * Detectar portal em uma imagem
   */
  static async detectPortal(portalId, imageUrl) {
    return this.request(`/api/portals/${portalId}/detect`, {
      method: 'POST',
      body: JSON.stringify({ image_url: imageUrl }),
    });
  }

  // ===== EXPLORAÇÕES =====

  /**
   * Registrar uma nova exploração
   */
  static async createExploration(explorationData) {
    return this.request('/api/explorations', {
      method: 'POST',
      body: JSON.stringify(explorationData),
    });
  }

  // ===== UTILITÁRIOS =====

  /**
   * Verificar saúde da API
   */
  static async healthCheck() {
    return this.request('/api/health');
  }

  /**
   * Upload de imagem (simulado - em produção seria para um serviço de storage)
   */
  static async uploadImage(imageFile) {
    // Simular upload convertendo para base64
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          success: true,
          data: {
            url: e.target.result,
            filename: imageFile.name,
            size: imageFile.size,
          }
        });
      };
      reader.readAsDataURL(imageFile);
    });
  }

  /**
   * Converter coordenadas para nome de localização (mock)
   */
  static async reverseGeocode(latitude, longitude) {
    // Simulação - em produção usaria uma API de geocoding real
    return {
      success: true,
      data: {
        location_name: `Localização ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: 'Cidade Exemplo',
        country: 'Brasil'
      }
    };
  }
}

export default APIService;

