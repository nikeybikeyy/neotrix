import React from 'react';
import { render, screen } from '@testing-library/react';
import { ConsoleStreamProvider, useConsoleStream } from './realtime-console-stream';

function TestConsumer() {
  const { connected, events, error } = useConsoleStream();
  return (
    <div>
      <span data-testid="connected">{connected ? 'yes' : 'no'}</span>
      <span data-testid="events">{events.length}</span>
      <span data-testid="error">{error || 'none'}</span>
    </div>
  );
}

describe('ConsoleStreamProvider', () => {
  it('provides default state when no workspaceId', () => {
    render(
      <ConsoleStreamProvider workspaceId="">
        <TestConsumer />
      </ConsoleStreamProvider>,
    );
    expect(screen.getByTestId('connected').textContent).toBe('no');
    expect(screen.getByTestId('events').textContent).toBe('0');
    expect(screen.getByTestId('error').textContent).toBe('none');
  });

  it('provides default state with workspaceId', () => {
    render(
      <ConsoleStreamProvider workspaceId="test-ws">
        <TestConsumer />
      </ConsoleStreamProvider>,
    );
    expect(screen.getByTestId('connected').textContent).toBe('no');
    expect(screen.getByTestId('events').textContent).toBe('0');
  });

  it('creates EventSource when workspaceId is provided', () => {
    const originalEventSource = global.EventSource;
    const mockClose = jest.fn();
    global.EventSource = jest.fn(() => ({
      onopen: null,
      onmessage: null,
      onerror: null,
      close: mockClose,
    })) as any;

    render(
      <ConsoleStreamProvider workspaceId="test-ws">
        <TestConsumer />
      </ConsoleStreamProvider>,
    );

    expect(global.EventSource).toHaveBeenCalledWith(
      '/api/neotrix/stream?workspaceId=test-ws',
    );

    global.EventSource = originalEventSource;
  });
});
