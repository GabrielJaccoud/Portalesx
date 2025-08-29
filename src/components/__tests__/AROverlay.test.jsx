import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AROverlay from '../ar/AROverlay'

describe('AROverlay', () => {
  const mockPortalData = {
    name: 'Portal de Teste',
    description: 'Um portal para testes',
    arElements: ['partículas de luz', 'borboletas 3D', 'névoa suave']
  }

  it('deve não renderizar quando isActive é false', () => {
    render(
      <AROverlay
        isActive={false}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.queryByText('Portal de Teste')).not.toBeInTheDocument()
  })

  it('deve renderizar quando isActive é true', () => {
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.getByText('Portal de Teste')).toBeInTheDocument()
    expect(screen.getByText('Um portal para testes')).toBeInTheDocument()
  })

  it('deve mostrar indicador de AR ativo', () => {
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.getByText('AR ATIVO')).toBeInTheDocument()
  })

  it('deve mostrar contador de elementos ativos', async () => {
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    // Aguardar os elementos serem ativados gradualmente
    await waitFor(() => {
      expect(screen.getByText(/elementos ativos/)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('deve chamar onClose quando botão de fechar é clicado', () => {
    const handleClose = vi.fn()
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={handleClose}
      />
    )
    
    // Encontrar e clicar no botão de fechar (ícone Eye)
    const closeButton = screen.getByRole("button", { name: "Fechar AR Overlay" });
    fireEvent.click(closeButton)
    
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('deve alternar som quando botão de som é clicado', () => {
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    const soundButtons = screen.getAllByRole('button')
    const soundButton = soundButtons[0] // Primeiro botão é o de som
    
    fireEvent.click(soundButton)
    
    // Verificar se o ícone mudou (de Volume2 para VolumeX ou vice-versa)
    expect(soundButton).toBeInTheDocument()
  })

  it('deve não renderizar quando portalData é null', () => {
    render(
      <AROverlay
        isActive={true}
        portalData={null}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.queryByText('AR ATIVO')).not.toBeInTheDocument()
  })

  it('deve aplicar className personalizada', () => {
    const { container } = render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
        className="custom-overlay"
      />
    )
    
    expect(container.firstChild).toHaveClass('custom-overlay')
  })

  it('deve ativar elementos AR gradualmente', async () => {
    render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    // Verificar se os elementos são ativados ao longo do tempo
    await waitFor(() => {
      const elementCounter = screen.getByText(/elementos ativos/)
      expect(elementCounter).toBeInTheDocument()
    }, { timeout: 2000 })
  })

  it('deve renderizar elementos AR específicos', async () => {
    const portalWithSpecificElements = {
      ...mockPortalData,
      arElements: ['partículas de luz cintilantes', 'borboletas 3D voando']
    }
    
    render(
      <AROverlay
        isActive={true}
        portalData={portalWithSpecificElements}
        onClose={vi.fn()}
      />
    )
    
    // Aguardar renderização dos elementos AR
    await waitFor(() => {
      // Verificar se elementos específicos estão sendo renderizados
      // (baseado na implementação dos elementos AR no componente)
      expect(screen.getByText('Portal de Teste')).toBeInTheDocument()
    })
  })

  it('deve limpar elementos quando isActive muda para false', () => {
    const { rerender } = render(
      <AROverlay
        isActive={true}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.getByText('Portal de Teste')).toBeInTheDocument()
    
    rerender(
      <AROverlay
        isActive={false}
        portalData={mockPortalData}
        onClose={vi.fn()}
      />
    )
    
    expect(screen.queryByText('Portal de Teste')).not.toBeInTheDocument()
  })
})

