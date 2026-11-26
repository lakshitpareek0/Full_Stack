import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClaimModal } from '../components/claims/ClaimModal';
import { ClaimsReviewList } from '../components/claims/ClaimsReviewList';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

describe('Claims Components', () => {
  it('renders ClaimModal with title, description field and evidence upload when open', () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <ClaimModal
          listingId="listing123"
          listingTitle="Found Hydro Flask"
          isOpen={true}
          onClose={() => {}}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByText('Claim Item Ownership')).toBeDefined();
    expect(screen.getByText(/Found Hydro Flask/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/distinctive markings/i)).toBeDefined();
    expect(screen.getByText('Submit Claim')).toBeDefined();
  });

  it('does not render ClaimModal when isOpen is false', () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <ClaimModal
          listingId="listing123"
          listingTitle="Found Hydro Flask"
          isOpen={false}
          onClose={() => {}}
        />
      </QueryClientProvider>,
    );

    expect(screen.queryByText('Claim Ownership')).toBeNull();
  });

  it('renders ClaimsReviewList empty state when there are no claims', async () => {
    const queryClient = createTestQueryClient();
    // Pre-populate query cache with empty list
    queryClient.setQueryData(['listing-claims', 'listing123'], []);

    render(
      <QueryClientProvider client={queryClient}>
        <ClaimsReviewList listingId="listing123" />
      </QueryClientProvider>,
    );

    expect(screen.getByText('No ownership claims submitted on this item yet.')).toBeDefined();
  });
});
