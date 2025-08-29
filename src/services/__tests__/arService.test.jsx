import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { ARService } from '../arService';

describe('ARService', () => {
  // Mock da variável de ambiente para o teste
  beforeAll(() => {
    process.env.VITE_OPENAI_API_KEY = "test_key";
  });

  afterAll(() => {
    delete process.env.VITE_OPENAI_API_KEY;
  });

  describe('activatePortal', () => {
    it('deve ativar um portal conhecido', async () => {
      const portalId = 'portal-123';
      
      const result = await ARService.activatePortal(portalId);

      expect(result.success).toBe(true);
      expect(result.data.id).toBe(portalId);
      expect(result.data.name).toBe('Portal da Antiga Biblioteca');
      expect(result.data.arContent).toBeDefined();
      expect(result.data.arContent.animations).toContain('livros flutuando');
    });

    it('deve ativar um portal desconhecido com dados padrão', async () => {
      const portalId = 'portal-unknown';
      
      const result = await ARService.activatePortal(portalId);

      expect(result.success).toBe(true);
      expect(result.data.id).toBe(portalId);
      expect(result.data.name).toBe('Portal Desconhecido');
      expect(result.data.arContent).toBeDefined();
      expect(result.data.arContent.sounds).toContain('som ambiente misterioso');
    });

    it('deve simular delay na ativação', async () => {
      const startTime = Date.now();
      const portalId = 'portal-456';
      
      await ARService.activatePortal(portalId);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Deve ter levado pelo menos 1 segundo (simulação de delay)
      expect(duration).toBeGreaterThanOrEqual(1000);
    });
  });
});


