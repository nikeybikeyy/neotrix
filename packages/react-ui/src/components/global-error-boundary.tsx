import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class GlobalErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("GlobalErrorBoundary Caught Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen items-center justify-center bg-bg-primary font-sans">
           <div className="max-w-md p-8 border border-red-500/20 bg-bg-elevated shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-2xl flex flex-col items-center backdrop-blur-sm">
             <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-5 text-red-500 shadow-inner">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
               </svg>
             </div>
             <h2 className="text-xl font-bold text-text-primary mb-2">System Interruption</h2>
             <p className="text-sm text-text-muted mb-6 text-center">
               We encountered a critical runtime error in the interface.
             </p>
             <div className="bg-bg-sunken border border-border text-red-400 p-4 rounded-lg w-full mb-8 font-mono text-xs overflow-x-auto">
               {this.state.error?.message || "Unknown error occurred."}
             </div>
             <div className="flex gap-3 w-full">
               <button 
                 onClick={() => this.setState({ hasError: false, error: null })} 
                 className="bg-bg-sunken border border-border text-text-primary hover:bg-bg-hover transition-all px-4 py-2.5 rounded-lg text-sm font-semibold w-1/2 flex items-center justify-center shadow-sm"
               >
                 Try Again
               </button>
               <button 
                 onClick={() => window.location.href = '/'} 
                 className="bg-accent text-white hover:bg-accent-light transition-all px-4 py-2.5 rounded-lg text-sm font-semibold w-1/2 flex items-center justify-center gap-2 shadow-sm"
               >
                 Restart Session
               </button>
             </div>
           </div>
        </div>
      );
    }
    return this.props.children;
  }
}
