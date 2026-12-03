import {ArrowLeft} from 'lucide-react';
import {Link} from '../lib/router';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';

export function NotFoundPage() {
  const {locale, t} = useLanguage();

  usePageSeo(
    {
      title: `${t.notFound.title} — Hibrahim Nsita`,
      description: t.notFound.description,
      path: '/404',
      noIndex: true,
    },
    locale
  );

  return (
    <div className="max-w-[720px] mx-auto px-6 py-24 text-center space-y-6">
      <p className="font-mono text-sm text-[#6C737E]">404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111315]">
        {t.notFound.title}
      </h1>
      <p className="text-base text-[#4B525C]">{t.notFound.description}</p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.notFound.backHome}</span>
        </Link>
      </div>
    </div>
  );
}
