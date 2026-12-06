import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppConnectionsPage } from './index';

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve(new Response(null, { status: 200 })),
  ) as jest.Mock;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('AppConnectionsPage', () => {
  it('renders the page title', () => {
    render(<AppConnectionsPage />);
    expect(screen.getByText('Integrations Hub')).toBeDefined();
  });

  it('renders all integration cards', () => {
    render(<AppConnectionsPage />);
    expect(screen.getByText('Google Workspace')).toBeDefined();
    expect(screen.getByText('Slack')).toBeDefined();
    expect(screen.getByText('Stripe')).toBeDefined();
    expect(screen.getByText('Notion')).toBeDefined();
    expect(screen.getByText('PostgreSQL')).toBeDefined();
    expect(screen.getByText('Custom Integration')).toBeDefined();
  });

  it('shows connected status for integrations with status connected', () => {
    render(<AppConnectionsPage />);
    const connectedBadges = screen.getAllByText('Connected');
    expect(connectedBadges.length).toBeGreaterThanOrEqual(2);
  });

  it('calls fetch on connect button click', async () => {
    render(<AppConnectionsPage />);
    const connectButtons = screen.getAllByText('Connect');
    fireEvent.click(connectButtons[0]);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/app-connections/slack/authorize',
        { method: 'POST' },
      );
    });
  });

  it('has aria-label on revoke buttons', () => {
    render(<AppConnectionsPage />);
    const revokeButton = screen.getByLabelText('Revoke Google Workspace connection');
    expect(revokeButton).toBeDefined();
  });
});
