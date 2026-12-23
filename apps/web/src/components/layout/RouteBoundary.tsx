import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card } from '../ui/index.js';

export function RouteLoadingFallback({ label = 'module' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-4"
      data-testid="route-loading-fallback"
    >
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex items-center gap-3">
          <span
            className="h-5 w-5 rounded-full border-2 border-navy-900 border-t-transparent animate-spin motion-reduce:animate-none shrink-0"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-navy-900">
            Loading {label}&hellip;
          </p>
        </div>
        <div className="mt-4 space-y-2.5" aria-hidden="true">
          <div className="h-4 w-2/3 rounded bg-slate-200 animate-pulse motion-reduce:animate-none" />
          <div className="h-3 w-full rounded bg-slate-100 animate-pulse motion-reduce:animate-none" />
          <div className="h-3 w-5/6 rounded bg-slate-100 animate-pulse motion-reduce:animate-none" />
        </div>
      </Card>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class RouteErrorBoundary extends Component<
  { children: ReactNode; label?: string },
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unable to load this module.',
    };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error is rendered gracefully inside fallback UI without crashing AppShell.
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  override render() {
    if (this.state.hasError) {
      return (
        <Card padding="lg" className="space-y-4">
          <Alert tone="error" title={`Could not load ${this.props.label ?? 'this page'}`}>
            <p className="text-sm">
              A network or chunk-loading error interrupted navigation.{' '}
              <span className="font-mono text-xs">{this.state.message}</span>
            </p>
          </Alert>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="primary" size="sm" onClick={this.handleRetry}>
              Retry Loading
            </Button>
            <Link to="/">
              <Button type="button" variant="outline" size="sm">
                Return to Home
              </Button>
            </Link>
          </div>
        </Card>
      );
    }
    return this.props.children;
  }
}

export function LazyRoute({ label, children }: { label: string; children: ReactNode }) {
  return (
    <RouteErrorBoundary label={label}>
      <Suspense fallback={<RouteLoadingFallback label={label} />}>{children}</Suspense>
    </RouteErrorBoundary>
  );
}
