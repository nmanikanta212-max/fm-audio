import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("FM Audio UI error:", error, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-surface text-on-surface p-6">
          <div className="max-w-sm w-full rounded-2xl bg-surface-container border border-outline-variant p-6 text-center flex flex-col gap-3">
            <h1 className="font-headline text-[22px] font-bold text-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-[14px] text-on-surface-variant leading-relaxed">
              FM Audio hit an unexpected error. Reload to return to your listening queue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-1 inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-full bg-primary-container text-on-primary-container font-label text-[14px] cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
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
