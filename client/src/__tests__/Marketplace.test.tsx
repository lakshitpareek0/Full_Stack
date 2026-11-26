import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ListingCard } from '../components/marketplace/ListingCard';
import { CategoryFilter } from '../components/marketplace/CategoryFilter';
import { Listing } from '../types/marketplace';

const mockListing: Listing = {
  _id: 'listing123',
  title: 'Calculus Early Transcendentals',
  description: 'Near-mint condition with no markings or torn pages.',
  price: 45,
  type: 'SELL',
  condition: 'LIKE_NEW',
  status: 'ACTIVE',
  location: 'Engineering Library',
  images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'],
  categoryId: {
    _id: 'cat1',
    name: 'Textbooks & Academics',
    slug: 'textbooks-academics',
  },
  ownerId: {
    _id: 'owner1',
    name: 'Alice Student',
    email: 'alice@campus.edu',
    role: 'STUDENT',
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('Marketplace Components', () => {
  it('renders ListingCard with title, price, condition, and location', () => {
    render(
      <BrowserRouter>
        <ListingCard listing={mockListing} />
      </BrowserRouter>,
    );

    expect(screen.getByText('Calculus Early Transcendentals')).toBeDefined();
    expect(screen.getByText('$45.00')).toBeDefined();
    expect(screen.getByText('LIKE NEW')).toBeDefined();
    expect(screen.getByText('Engineering Library')).toBeDefined();
    expect(screen.getByText('Textbooks & Academics')).toBeDefined();
  });

  it('renders CategoryFilter with all category items', () => {
    const categories = [
      { _id: 'c1', name: 'Academics', slug: 'academics' },
      { _id: 'c2', name: 'Electronics', slug: 'electronics' },
    ];
    let selectedId = '';

    render(
      <CategoryFilter
        categories={categories}
        selectedCategoryId={selectedId}
        onSelectCategory={(id) => {
          selectedId = id;
        }}
      />,
    );

    expect(screen.getByText('All Categories')).toBeDefined();
    expect(screen.getByText('Academics')).toBeDefined();
    expect(screen.getByText('Electronics')).toBeDefined();
  });
});
