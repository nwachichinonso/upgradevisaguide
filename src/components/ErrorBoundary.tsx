import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred within the neural network.";
      let isFirestoreError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `Protocol Error: ${parsed.error} during ${parsed.operationType} on ${parsed.path || 'unknown path'}`;
            isFirestoreError = true;
          }
        }
      } catch (e) {
        // Not a JSON error message
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-white rounded-[40px] shadow-2xl border border-red-100 p-10 text-center space-y-8"
          >
            <div className="w-20 h-20 bg-red-50 rounded-[32px] flex items-center justify-center mx-auto shadow-sm">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            
            <div className="space-y-3">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Disruption</h1>
              <p className="text-sm text-gray-500 font-medium leading-relaxed">
                {errorMessage}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={this.handleReset}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-gray-200"
              >
                <RotateCcw className="w-4 h-4" /> Reinitialize Protocol
              </button>
              <button 
                onClick={this.handleGoHome}
                className="w-full py-4 bg-white text-gray-600 border border-gray-100 rounded-2xl font-bold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" /> Return to Command Center
              </button>
            </div>

            {isFirestoreError && (
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">
                Security Protocol Violation Detected
              </p>
            )}
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
