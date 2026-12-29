import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0e17] text-[#f3f5fa] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#141928] p-8 text-center">
            <h1 className="font-display text-3xl font-semibold text-[#f3f5fa]">
              Something interrupted the capsule
            </h1>
            <p className="mt-3 text-sm text-[#9ea8c2] leading-relaxed break-words">
              {this.state.message.startsWith('{')
                ? 'A database permission or connection issue occurred. Please reload and sign in if needed.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#edd7a9] transition-colors whitespace-nowrap"
            >
              Reload capsule
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
