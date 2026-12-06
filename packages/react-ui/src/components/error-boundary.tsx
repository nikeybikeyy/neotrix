import { Component, type ReactNode } from 'react';

function reportError(error: Error, componentStack?: string) {
  console.error('[ErrorBoundary] Caught:', error, componentStack);
  try {
    const body = JSON.stringify({
      error: { message: error.message, name: error.name, stack: error.stack },
      componentStack,
      url: window.location.href,
      userAgent: navigator.userAgent,
    })
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/v1/health/client-error', body)
    } else {
      fetch('/api/v1/health/client-error', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
    }
  } catch {
  }
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string }) {
    reportError(error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="flex min-h-[400px] items-center justify-center bg-[#050505] p-8">
          <div className="max-w-md text-center">
            <div className="mb-4 text-4xl">⚠</div>
            <h2 className="mb-2 text-xl font-semibold text-white">Something went wrong</h2>
            <p className="mb-6 text-sm text-white/60">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: undefined });
                window.location.reload();
              }}
              className="rounded-lg bg-purple-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-500"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
