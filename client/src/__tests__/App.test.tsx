import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('CampusLoop Frontend', () => {
  it('renders application brand, navigation, and auth links', () => {
    render(<App />);
    expect(screen.getAllByText(/CampusLoop/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Explore marketplace/i })).toBeDefined();
    expect(screen.getAllByText(/Sign In/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Register/i).length).toBeGreaterThan(0);
  });
});
