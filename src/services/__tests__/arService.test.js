import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ARService } from '../arService'

// Mock do OpenAI
vi.mock('openai', () => ({
  default: vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: vi.fn()
      }
    }
  }))
}))

describe('ARService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('detectPortal', () => {
    it('deve detectar um portal com sucesso', async () => {
      const mockOpenAIResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              isDetected: true,
              confidence: 0.85,
              portalName: 'Portal da Floresta Encantada',
              portalDescription: 'Uma passagem mística para um reino de fadas',
              arElements: ['partículas de luz', 'som de flauta', 'borboletas 3D']
            })
          }
        }]
      }

      // Mock da implementação do OpenAI
      const mockCreate = vi.fn().mockResolvedValue(mockOpenAIResponse)
      vi.doMock('openai', () => ({
        default: vi.fn().mockImplementation(() => ({
          chat: {
            completions: {
              create: mockCreate
            }
          }
        }))
      }))

      const imageUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD'
      const result = await ARService.detectPortal(imageUrl)

      expect(result.success).toBe(true)
      expect(result.data.isDetected).toBe(true)
      expect(result.data.confidence).toBe(0.85)
      expect(result.data.portalName).toBe('Portal da Floresta Encantada')
      expect(result.data.arElements).toHaveLength(3)
    })

    it('deve retornar não detectado quando nenhum portal é encontrado', async () => {
      const mockOpenAIResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              isDetected: false,
              confidence: 0.2,
              message: 'Nenhum portal aparente detectado.'
            })
          }
        }]
      }

      const mockCreate = vi.fn().mockResolvedValue(mockOpenAIResponse)
      vi.doMock('openai', () => ({
        default: vi.fn().mockImplementation(() => ({
          chat: {
            completions: {
              create: mockCreate
            }
          }
        }))
      }))

      const imageUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD'
      const result = await ARService.detectPortal(imageUrl)

      expect(result.success).toBe(true)
      expect(result.data.isDetected).toBe(false)
      expect(result.data.confidence).toBe(0.2)
      expect(result.data.message).toBe('Nenhum portal aparente detectado.')
    })

    it('deve lidar com erro da API do OpenAI', async () => {
      const mockCreate = vi.fn().mockRejectedValue(new Error('API Error'))
      vi.doMock('openai', () => ({
        default: vi.fn().mockImplementation(() => ({
          chat: {
            completions: {
              create: mockCreate
            }
          }
        }))
      }))

      const imageUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD'
      const result = await ARService.detectPortal(imageUrl)

      expect(result.success).toBe(false)
      expect(result.error).toBe('API Error')
    })

    it('deve lidar com JSON inválido da resposta da IA', async () => {
      const mockOpenAIResponse = {
        choices: [{
          message: {
            content: 'Invalid JSON response'
          }
        }]
      }

      const mockCreate = vi.fn().mockResolvedValue(mockOpenAIResponse)
      vi.doMock('openai', () => ({
        default: vi.fn().mockImplementation(() => ({
          chat: {
            completions: {
              create: mockCreate
            }
          }
        }))
      }))

      const imageUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD'
      const result = await ARService.detectPortal(imageUrl)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Resposta da IA inválida.')
    })
  })

  describe('activatePortal', () => {
    it('deve ativar um portal conhecido', async () => {
      const portalId = 'portal-123'
      
      const result = await ARService.activatePortal(portalId)

      expect(result.success).toBe(true)
      expect(result.data.id).toBe(portalId)
      expect(result.data.name).toBe('Portal da Antiga Biblioteca')
      expect(result.data.arContent).toBeDefined()
      expect(result.data.arContent.animations).toContain('livros flutuando')
    })

    it('deve ativar um portal desconhecido com dados padrão', async () => {
      const portalId = 'portal-unknown'
      
      const result = await ARService.activatePortal(portalId)

      expect(result.success).toBe(true)
      expect(result.data.id).toBe(portalId)
      expect(result.data.name).toBe('Portal Desconhecido')
      expect(result.data.arContent).toBeDefined()
      expect(result.data.arContent.sounds).toContain('som ambiente misterioso')
    })

    it('deve simular delay na ativação', async () => {
      const startTime = Date.now()
      const portalId = 'portal-456'
      
      await ARService.activatePortal(portalId)
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Deve ter levado pelo menos 1 segundo (simulação de delay)
      expect(duration).toBeGreaterThanOrEqual(1000)
    })
  })
})

