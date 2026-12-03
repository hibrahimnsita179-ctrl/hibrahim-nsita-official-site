import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false, errorMessage: ''};
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail =
        'Un incident technique temporaire empêche l’affichage de cette vue.';
      try {
        const parsed = JSON.parse(this.state.errorMessage) as {error?: string};
        if (parsed.error?.includes('Missing or insufficient permissions')) {
          friendlyDetail =
            'Accès refusé par les règles de sécurité Firestore. Vérifiez votre session propriétaire autorisée.';
        } else if (parsed.error?.includes('Quota exceeded')) {
          friendlyDetail =
            'Le quota gratuit quotidien de la base de données est temporairement atteint.';
        }
      } catch {
        // Non-JSON error message; keep generic friendly detail
      }

      return (
        <div className="min-h-screen bg-[#F8F8F6] text-[#111315] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E4E0] rounded-2xl p-8 space-y-5">
            <p className="font-mono text-xs uppercase tracking-wider text-[#6C737E]">
              HIBRAHIM NSITA
            </p>
            <h1 className="font-display text-2xl font-bold text-[#111315]">
              Interruption de l’interface
            </h1>
            <p className="text-sm text-[#4B525C] leading-relaxed">{friendlyDetail}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors min-h-[44px]"
              >
                Recharger la page
              </button>
              <a
                href="/"
                className="px-4 py-2.5 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors min-h-[44px] inline-flex items-center"
              >
                Retour à l’accueil
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
