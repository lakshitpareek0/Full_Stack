import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('CampusLoop Frontend', () => {
  it('renders application brand and initial layout', () => {
    render(<App />);
    expect(screen.getAllByText(/CampusLoop/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Smart Campus Platform/i)).toBeDefined();
    expect(screen.getByText(/System Architecture & Connectivity/i)).toBeDefined();
  });
});
