import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {Link, useRouter} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';

export function SiteHeader() {
  const {pathname} = useRouter();
  const {t} = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {to: '/biographie', label: t.nav.biography},
    {to: '/projets', label: t.nav.projects},
    {to: '/competences', label: t.nav.skills},
    {to: '/publications', label: t.nav.publications},
  ];

  const isActive = (to: string) =>
    pathname === to || (to !== '/' && pathname.startsWith(`${to}/`));

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E2E4E0]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <Link
          to="/"
          aria-label={t.nav.homeAria}
          onClick={() => setMobileMenuOpen(false)}
          className="font-display text-lg font-bold tracking-tight text-[#111315] whitespace-nowrap shrink-0 hover:text-[#1D4ED8] transition-colors"
        >
          HIBRAHIM NSITA
        </Link>

        {/* Zone 2: 4 single-line navigation links */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#111315] border-[#1D4ED8]'
                    : 'text-[#4B525C] border-transparent hover:text-[#111315] hover:border-[#D0D4CD]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {t.nav.contactCta}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E4E0] bg-white text-[#111315] hover:bg-[#F1F1EE] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t border-[#E2E4E0] bg-[#F8F8F6] px-6 py-4"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#1D4ED8] border border-[#E2E4E0]'
                      : 'text-[#111315] hover:bg-[#F1F1EE]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#111315] text-white text-base font-medium hover:bg-[#1D4ED8] transition-colors"
            >
              {t.nav.contactCta}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
