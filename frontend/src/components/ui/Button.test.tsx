import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('ocupa el ancho completo por defecto, como esperan los formularios', () => {
    render(<Button>Guardar</Button>);

    expect(screen.getByRole('button', { name: 'Guardar' }).className).toContain('w-full');
  });

  it('deja el ancho al contenido cuando fullWidth es false', () => {
    render(
      <Button variant="ghost" fullWidth={false}>
        Buscar
      </Button>,
    );

    const boton = screen.getByRole('button', { name: 'Buscar' });
    expect(boton.className).not.toContain('w-full');
    expect(boton.className).toContain('bg-transparent');
  });

  it('mantiene las clases que se le pasan', () => {
    render(
      <Button fullWidth={false} className="shrink-0 whitespace-nowrap">
        Nueva
      </Button>,
    );

    const boton = screen.getByRole('button', { name: 'Nueva' });
    expect(boton.className).toContain('shrink-0');
    expect(boton.className).toContain('whitespace-nowrap');
  });
});
