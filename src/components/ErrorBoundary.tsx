import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetState = () => {
    try {
      localStorage.removeItem('aura_coffee_cart_items');
      localStorage.removeItem('aura_coffee_orders');
    } catch {
      // ignore
    }
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F4EF] text-[#1C1917] flex items-center justify-center p-5 sm:p-8 font-sans">
          <div className="max-w-md w-full bg-[#FCFBF8] border border-[#1C1917]/12 rounded-2xl p-6 sm:p-8 shadow-[0_24px_60px_rgba(28,25,23,0.14)] space-y-6 text-center">
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-800 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <div className="space-y-2">
              <span className="text-[12px] font-sans font-medium text-[#8C6D46] block">
                Session Recovery
              </span>
              <h2 className="font-serif text-3xl font-light text-[#1C1917]">
                Something interrupted the page
              </h2>
              <p className="text-[13px] text-[#5C564E] leading-relaxed">
                An unexpected error occurred. Reload to continue or reset saved bag data if the issue persists.
              </p>
            </div>

            {this.state.error && (
              <div className="text-left bg-[#F6F4EF] border border-[#1C1917]/10 rounded-xl p-3 text-[11px] font-mono text-[#5C564E] max-h-24 overflow-y-auto break-all">
                {this.state.error.message || 'Unknown runtime error'}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 px-4 py-2.5 min-h-[42px] rounded-full bg-[#1C1917] text-[#FCFBF8] hover:bg-[#332E29] text-[12px] font-sans font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Page</span>
              </button>

              <button
                type="button"
                onClick={this.handleResetState}
                className="flex-1 px-4 py-2.5 min-h-[42px] rounded-full border border-[#1C1917]/20 bg-[#FCFBF8] text-[#1C1917] hover:border-red-700 hover:text-red-700 text-[12px] font-sans font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Bag</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
