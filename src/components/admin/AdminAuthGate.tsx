import {useState} from 'react';
import {type User, signInWithPopup, signOut} from 'firebase/auth';
import {AlertTriangle, ArrowLeft, Lock, LogOut, ShieldCheck} from 'lucide-react';
import {AUTHORIZED_OWNER_EMAIL, auth, formatAdminError, googleProvider} from '../../lib/firebase';
import {type OwnerAuthState, claimOwnerLockAndSeed} from '../../lib/adminService';
import {Link} from '../../lib/router';

interface AdminAuthGateProps {
  user: User | null;
  authLoading: boolean;
  ownerState: OwnerAuthState | null;
  onClaimCompleted: () => Promise<void>;
}

export function AdminAuthGate({
  user,
  authLoading,
  ownerState,
  onClaimCompleted,
}: AdminAuthGateProps) {
  const [busy, setBusy] = useState(false);
  const [seedDefaults, setSeedDefaults] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorText(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Erreur de connexion Google.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorText('La fenêtre de connexion Google a été fermée avant la validation.');
      } else if (msg.includes('unauthorized-domain')) {
        setErrorText(
          'Ce domaine n’est pas encore autorisé dans Firebase Authentication (Authorized Domains).'
        );
      } else {
        setErrorText(`Échec de l’authentification : ${msg}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setErrorText(null);
    setBusy(true);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  };

  const handleClaimOwner = async () => {
    if (!user) return;
    setErrorText(null);
    setBusy(true);
    try {
      await claimOwnerLockAndSeed(user, seedDefaults);
      await onClaimCompleted();
    } catch (error) {
      const msg = formatAdminError(error, 'Erreur inconnue.');
      setErrorText(`Impossible d’activer le verrou propriétaire : ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111315] flex flex-col justify-between p-4 sm:p-6">
      <header className="max-w-[960px] w-full mx-auto flex items-center justify-between py-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4B525C] hover:text-[#111315] transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au site public</span>
        </Link>
        <span className="font-mono text-xs text-[#6C737E]">HIBRA ADMIN</span>
      </header>

      <main className="max-w-lg w-full mx-auto my-8">
        <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#1D4ED8]" />
            </div>
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-wider text-[#6C737E]">
                Espace privé · Hibrahim Nsita
              </p>
              <h1 className="font-display text-2xl font-bold text-[#111315]">
                Administration HIBRA ADMIN
              </h1>
            </div>
          </div>

          {authLoading ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#4B525C]">Vérification sécurisée de la session...</p>
            </div>
          ) : !user ? (
            <div className="space-y-5">
              <p className="text-sm text-[#4B525C] leading-relaxed">
                Cet espace d’administration est strictement réservé au propriétaire du site officiel{' '}
                <strong className="text-[#111315]">Hibrahim Nsita</strong>. Connectez-vous
                exclusivement avec le compte Google autorisé.
              </p>

              <div className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] space-y-1">
                <p className="text-xs font-medium text-[#6C737E]">Compte propriétaire autorisé</p>
                <p className="font-mono text-xs sm:text-sm text-[#111315] break-all">
                  {AUTHORIZED_OWNER_EMAIL}
                </p>
              </div>

              {errorText && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626] text-xs sm:text-sm text-[#991B1B]"
                >
                  {errorText}
                </div>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl transition-colors min-h-[48px]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {busy ? 'Connexion Google en cours...' : 'Se connecter avec Google'}
                </span>
              </button>
            </div>
          ) : ownerState?.status === 'unauthorized' ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#DC2626] space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#991B1B]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Accès refusé — Compte non autorisé</span>
                </div>
                <p className="text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
                  {ownerState.reason === 'unverified_email'
                    ? 'L’adresse e-mail de ce compte Google n’est pas vérifiée.'
                    : `Le compte connecté (${user.email || 'inconnu'}) n’est pas autorisé à administrer ce site.`}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[48px]"
              >
                <LogOut className="w-4 h-4" />
                <span>Se déconnecter et changer de compte</span>
              </button>
            </div>
          ) : ownerState?.status === 'locked_to_other_uid' ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#DC2626] space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#991B1B]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Verrou UID non concordant</span>
                </div>
                <p className="text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
                  L’espace propriétaire est déjà verrouillé sur un identifiant UID distinct (
                  <span className="font-mono">{ownerState.lockedUid}</span>). Par sécurité, cet
                  accès est bloqué.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[48px]"
              >
                <LogOut className="w-4 h-4" />
                <span>Se déconnecter</span>
              </button>
            </div>
          ) : ownerState?.status === 'unclaimed' ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] space-y-2">
                <p className="text-xs font-semibold text-[#1D4ED8]">
                  Première initialisation sécurisée
                </p>
                <p className="text-sm text-[#111315] leading-relaxed">
                  Identité vérifiée : <strong className="font-mono">{user.email}</strong>
                </p>
                <p className="text-xs text-[#6C737E] font-mono break-all">UID : {user.uid}</p>
              </div>

              <p className="text-sm text-[#4B525C] leading-relaxed">
                En activant votre espace propriétaire, les règles Firestore verrouilleront
                définitivement l’administration sur cet UID unique. Aucun autre compte ne pourra
                modifier vos contenus ou lire vos messages privés.
              </p>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={seedDefaults}
                  onChange={(e) => setSeedDefaults(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#1D4ED8]"
                />
                <span className="text-xs sm:text-sm text-[#111315] leading-relaxed">
                  Importer automatiquement le profil, la biographie, les 3 projets HIBRA, les 5
                  publications en brouillon et les liens YouTube / Facebook actuels dans Firestore.
                </span>
              </label>

              {errorText && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626] text-xs sm:text-sm text-[#991B1B]"
                >
                  {errorText}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleClaimOwner}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-xl transition-colors min-h-[48px]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {busy
                      ? 'Initialisation en cours...'
                      : 'Activer et verrouiller mon espace propriétaire'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#4B525C] bg-white border border-[#E2E4E0] hover:border-[#111315] rounded-xl transition-colors min-h-[48px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Quitter</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <footer className="max-w-[960px] w-full mx-auto text-center text-xs text-[#6C737E] py-2">
        Protection Firebase Authentication + Firestore Rules · Aucune inscription publique.
      </footer>
    </div>
  );
}
