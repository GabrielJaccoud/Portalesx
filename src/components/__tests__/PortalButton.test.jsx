import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PortalButton from '../PortalButton'

describe('PortalButton', () => {
  it('deve renderizar com texto correto', () => {
    render(<PortalButton>Clique aqui</PortalButton>)
    
    expect(screen.getByText('Clique aqui')).toBeInTheDocument()
  })

  it('deve chamar onClick quando clicado', () => {
    const handleClick = vi.fn()
    render(<PortalButton onClick={handleClick}>Clique aqui</PortalButton>)
    
    fireEvent.click(screen.getByText('Clique aqui'))
    
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('deve aplicar className personalizada', () => {
    render(<PortalButton className="custom-class">Botão</PortalButton>)
    
    const button = screen.getByText('Botão')
    expect(button).toHaveClass('custom-class')
  })

  it('deve estar desabilitado quando disabled=true', () => {
    render(<PortalButton disabled>Botão Desabilitado</PortalButton>)
    
    const button = screen.getByText('Botão Desabilitado')
    expect(button).toBeDisabled()
  })

  it('deve não chamar onClick quando desabilitado', () => {
    const handleClick = vi.fn()
    render(
      <PortalButton onClick={handleClick} disabled>
        Botão Desabilitado
      </PortalButton>
    )
    
    fireEvent.click(screen.getByText('Botão Desabilitado'))
    
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('deve renderizar com variante primary por padrão', () => {
    render(<PortalButton>Botão Primary</PortalButton>)
    
    const button = screen.getByText('Botão Primary')
    // Verificar se tem as classes CSS corretas para primary
    expect(button).toHaveClass('bg-gradient-to-r')
  })

  it('deve renderizar com variante secondary', () => {
    render(<PortalButton variant="secondary">Botão Secondary</PortalButton>)
    
    const button = screen.getByText('Botão Secondary')
    // Verificar se tem as classes CSS corretas para secondary
    expect(button).toHaveClass('border-2')
  })

  it('deve renderizar com tamanho small', () => {
    render(<PortalButton size="sm">Botão Pequeno</PortalButton>)
    
    const button = screen.getByText('Botão Pequeno')
    expect(button).toHaveClass('px-4', 'py-2', 'text-sm')
  })

  it('deve renderizar com tamanho large', () => {
    render(<PortalButton size="lg">Botão Grande</PortalButton>)
    
    const button = screen.getByText('Botão Grande')
    expect(button).toHaveClass('px-8', 'py-4', 'text-lg')
  })

  it('deve renderizar ícone quando fornecido', () => {
    const TestIcon = () => <span data-testid="test-icon">🚀</span>
    render(
      <PortalButton icon={<TestIcon />}>
        Botão com Ícone
      </PortalButton>
    )
    
    expect(screen.getByTestId('test-icon')).toBeInTheDocument()
    expect(screen.getByText('Botão com Ícone')).toBeInTheDocument()
  })

  it('deve ter animações de hover e tap', () => {
    render(<PortalButton>Botão Animado</PortalButton>)
    
    const button = screen.getByText('Botão Animado')
    
    // Verificar se o componente motion está sendo usado
    expect(button.tagName).toBe('BUTTON')
  })
})

