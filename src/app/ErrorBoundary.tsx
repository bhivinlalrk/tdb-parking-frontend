import { Component, type ReactNode } from 'react';
import CrashMessage from '@/app/CrashMessage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasCrashed: boolean;
}

/**
 * Shows a message instead of a blank page when a component crashes. React only supports this
 * in a class, and logs the error to the console itself.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasCrashed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasCrashed: true };
  }

  render() {
    return this.state.hasCrashed ? <CrashMessage /> : this.props.children;
  }
}

export default ErrorBoundary;
