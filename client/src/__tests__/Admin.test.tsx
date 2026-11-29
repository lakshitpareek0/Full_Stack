import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

describe('Admin Dashboard UI Page', () => {
  it('renders admin control center header, metrics, and navigation tabs', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AdminDashboardPage />
        </BrowserRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Admin Control Center')).toBeDefined();
    expect(screen.getByText('Staff Portal')).toBeDefined();
    expect(screen.getByText(/Analytics & Overview/i)).toBeDefined();
    expect(screen.getByText(/Content Reports/i)).toBeDefined();
    expect(screen.getByText('Manage Users')).toBeDefined();
  });
});
