import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error): void {
    console.error('Application error caught by boundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] w-full items-center justify-center px-5 py-10">
          <div className="neu-surface w-full max-w-md rounded-[24px] p-6 text-center">
            <h1 className="text-[22px] font-extrabold text-[#102342]">
              Something went wrong
            </h1>
            <p className="mt-2 text-[14px] font-medium text-[#4C6282]">
              We hit an unexpected issue. Please refresh the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="neu-btn-rect-primary mt-5 inline-flex min-h-[46px] items-center justify-center rounded-[14px] px-6 text-[15px] font-bold text-white"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
