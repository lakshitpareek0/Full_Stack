import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MessagesPage } from '../pages/chat/MessagesPage';

vi.mock('../lib/socket', () => ({
  connectSocket: () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connected: true,
  }),
  getSocket: () => ({
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connected: true,
  }),
  disconnectSocket: vi.fn(),
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

describe('Messages UI Page', () => {
  it('renders messages page shell and conversation search input', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <MessagesPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Messages')).toBeDefined();
    expect(screen.getByPlaceholderText('Search conversations...')).toBeDefined();
    expect(screen.getByText('Select a Conversation')).toBeDefined();
  });
});
