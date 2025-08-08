import { describe, it, expect, vi, beforeEach } from 'vitest'
import APIService from '../apiService'

// Mock do fetch global
global.fetch = vi.fn()

describe('APIService', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('request', () => {
    it('deve fazer uma requisição GET com sucesso', async () => {
      const mockResponse = {
        success: true,
        data: { id: 1, name: 'Test Portal' }
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.request('/api/test')

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/test',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json'
          }
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('deve fazer uma requisição POST com dados', async () => {
      const mockData = { name: 'New Portal' }
      const mockResponse = { success: true, data: { id: 1, ...mockData } }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.request('/api/portals', {
        method: 'POST',
        body: JSON.stringify(mockData)
      })

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/portals',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(mockData),
          headers: {
            'Content-Type': 'application/json'
          }
        })
      )
      expect(result).toEqual(mockResponse)
    })

    it('deve lançar erro quando a resposta não é ok', async () => {
      const mockError = { error: 'Not found' }

      fetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => mockError
      })

      await expect(APIService.request('/api/notfound')).rejects.toThrow('Not found')
    })

    it('deve lançar erro quando fetch falha', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'))

      await expect(APIService.request('/api/test')).rejects.toThrow('Network error')
    })
  })

  describe('createUser', () => {
    it('deve criar um usuário com sucesso', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com'
      }
      const mockResponse = {
        success: true,
        data: { id: 1, ...userData }
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.createUser(userData)

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/users',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(userData)
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getPortals', () => {
    it('deve buscar portais com sucesso', async () => {
      const mockPortals = [
        { id: 1, name: 'Portal 1' },
        { id: 2, name: 'Portal 2' }
      ]
      const mockResponse = {
        success: true,
        data: mockPortals
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.getPortals()

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/portals',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json'
          }
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('createPortal', () => {
    it('deve criar um portal com sucesso', async () => {
      const portalData = {
        name: 'Test Portal',
        description: 'A test portal',
        image_url: 'http://example.com/image.jpg',
        creator_id: 1
      }
      const mockResponse = {
        success: true,
        data: { id: 1, ...portalData }
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.createPortal(portalData)

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/portals',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(portalData)
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('searchPortals', () => {
    it('deve buscar portais com parâmetros', async () => {
      const searchParams = {
        lat: -23.5505,
        lng: -46.6333,
        radius: 10,
        tags: 'art,mystical'
      }
      const mockResponse = {
        success: true,
        data: []
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.searchPortals(searchParams)

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/portals/search?lat=-23.5505&lng=-46.6333&radius=10&tags=art%2Cmystical',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json'
          }
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('healthCheck', () => {
    it('deve verificar a saúde da API', async () => {
      const mockResponse = {
        status: 'healthy',
        service: 'PORTALES API',
        version: '1.0.0'
      }

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      })

      const result = await APIService.healthCheck()

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/health',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json'
          }
        })
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('uploadImage', () => {
    it('deve simular upload de imagem', async () => {
      const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      
      const result = await APIService.uploadImage(mockFile)

      expect(result.success).toBe(true)
      expect(result.data.filename).toBe('test.jpg')
      expect(result.data.size).toBe(mockFile.size)
      expect(result.data.url).toContain('data:image/jpeg;base64')
    })
  })
})

