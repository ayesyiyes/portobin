import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-[#18181b]">
          <div className="max-w-md rounded-[24px] border border-[#e4e4e7] bg-[#f7f7f5] p-8">
            <h1 className="text-[22px] font-extrabold tracking-[-0.5px]">
              Terjadi kendala saat menampilkan halaman
            </h1>
            <p className="mt-2 text-[14px] text-[#52525c]">
              Muat ulang halaman untuk mencoba kembali.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-5 text-[14px] font-bold text-white hover:bg-[#ec4899]"
            >
              Muat ulang halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
