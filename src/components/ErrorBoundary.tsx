import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F3F6FB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#DCE4F0] shadow-classic p-6 text-center">
            <img
              src="/images/school-logo.jpg"
              alt="IPS Logo"
              className="w-16 h-16 rounded-2xl bg-black border border-[#D97706] object-contain p-1 mx-auto mb-3"
            />
            <h1 className="font-serif-classic font-bold text-xl text-[#162D59]">
              International Pioneers School
            </h1>
            <p className="text-sm text-[#475569] mt-2">
              Something went wrong. Tap below to reload safely — your progress is saved.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#162D59] text-white font-bold text-sm cursor-pointer"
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
