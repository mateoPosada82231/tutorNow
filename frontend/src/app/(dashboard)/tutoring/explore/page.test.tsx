import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExplorePage from './page';
import * as tutoringApi from '@/features/tutoring/api/tutoringApi';

vi.mock('@/features/tutoring/api/tutoringApi', () => ({
  fetchTutoringRequests: vi.fn(),
  fetchCatalogoMaterias: vi.fn().mockResolvedValue([]),
}));

describe('ExplorePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(tutoringApi.fetchTutoringRequests).mockResolvedValue({
      data: [],
      pagination: { page: 0, size: 10, totalElements: 0, totalPages: 0 },
    });
  });

  it('pide el feed de exploracion sin vista, para que el backend no lo confunda con mis asesorias', async () => {
    render(<ExplorePage />);

    await waitFor(() => expect(tutoringApi.fetchTutoringRequests).toHaveBeenCalled());

    const filtros = vi.mocked(tutoringApi.fetchTutoringRequests).mock.calls[0][0];
    expect(filtros).not.toHaveProperty('vista');
    expect(filtros).toMatchObject({ page: 0, size: 10 });
  });
});
