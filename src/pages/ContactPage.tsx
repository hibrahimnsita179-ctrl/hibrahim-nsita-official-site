import {useState, type FormEvent} from 'react';
import {Check, Copy, ExternalLink, Mail, MapPin} from 'lucide-react';
import {useLanguage} from '../i18n/LanguageContext';
import {usePageSeo} from '../lib/seo';
import {useSiteData} from '../lib/siteData';
import {SocialIcon} from '../components/SocialIcons';

export function ContactPage() {
  const {locale, t, pick} = useLanguage();
  const {siteConfig, submitVisitorContactMessage} = useSiteData();

  usePageSeo(
    {
      title:
        locale === 'fr'
          ? 'Contact — Hibrahim Nsita | Kinshasa, RDC'
          : 'Contact — Hibrahim Nsita | Kinshasa, DRC',
      description:
        locale === 'fr'
          ? 'Contacter Hibrahim Nsita à Kinshasa, RDC : coordonnées officielles et formulaire structuré pour collaborations et échanges.'
          : 'Contact Hibrahim Nsita in Kinshasa, DRC: official details and structured contact form for collaborations and inquiries.',
      path: '/contact',
      ogType: 'website',
      config: siteConfig,
    },
    locale
  );

  const hasEmail = siteConfig.contactEmail.trim().length > 0;
  const activeSocialLinks = siteConfig.socialLinks.filter(
    (s) => s.url.trim().length > 0
  );

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopyEmail = async () => {
    if (!hasEmail) return;
    try {
      await navigator.clipboard.writeText(siteConfig.contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const validateFields = () => {
    if (honeypot.trim().length > 0) {
      return false;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    return (
      name.trim().length >= 2 &&
      emailValid &&
      subject.trim().length >= 2 &&
      message.trim().length >= 5
    );
  };

  const buildFormattedBody = () => {
    return [
      `Nom : ${name.trim()}`,
      `E-mail : ${email.trim()}`,
      `Objet : ${subject.trim()}`,
      '',
      message.trim(),
    ].join('\n');
  };

  const handleCopyFormattedMessage = async () => {
    if (!validateFields()) {
      setFeedback({type: 'error', text: t.contact.validationError});
      return;
    }
    try {
      const prefix = hasEmail ? `Destinataire : ${siteConfig.contactEmail}\n` : '';
      await navigator.clipboard.writeText(`${prefix}${buildFormattedBody()}`);
      setFeedback({type: 'success', text: t.contact.copyMessageSuccess});
    } catch {
      setFeedback({type: 'error', text: t.contact.endpointError});
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (!validateFields()) {
      setFeedback({type: 'error', text: t.contact.validationError});
      return;
    }

    setIsSubmitting(true);
    try {
      await submitVisitorContactMessage({
        senderName: name.trim(),
        senderEmail: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setFeedback({
        type: 'success',
        text:
          locale === 'fr'
            ? 'Votre message a bien été enregistré et transmis de manière privée à Hibrahim Nsita.'
            : 'Your message has been securely saved and delivered privately to Hibrahim Nsita.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error) {
      if (error instanceof Error && error.message === 'RATE_LIMIT_COOLDOWN') {
        setFeedback({
          type: 'error',
          text:
            locale === 'fr'
              ? 'Veuillez patienter quelques secondes avant d’envoyer un nouveau message.'
              : 'Please wait a few seconds before sending another message.',
        });
      } else if (hasEmail) {
        const mailtoUrl = `mailto:${encodeURIComponent(
          siteConfig.contactEmail
        )}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(
          buildFormattedBody()
        )}`;
        window.location.href = mailtoUrl;
        setFeedback({type: 'success', text: t.contact.mailPreparedSuccess});
      } else {
        setFeedback({type: 'error', text: t.contact.endpointError});
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-20 lg:pt-16">
      <header className="max-w-3xl space-y-4 pb-12 border-b border-[#E2E4E0]">
        <p className="text-sm font-medium text-[#4B525C]">{t.contact.kicker}</p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#111315]">
          {t.contact.title}
        </h1>
        <p className="text-base sm:text-lg text-[#4B525C] leading-relaxed">{t.contact.lead}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-12 items-start">
        {/* Left Column: Public Details & Active Official Social Profiles */}
        <aside className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-semibold text-[#111315]">
              {t.contact.directInfoHeading}
            </h2>

            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#6C737E] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.contact.locationLabel}</span>
                </p>
                <p className="text-base font-medium text-[#111315]">
                  {pick(siteConfig.location)}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2E4E0] space-y-2">
                <p className="text-xs font-medium text-[#6C737E] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{t.contact.emailLabel}</span>
                </p>

                {hasEmail ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={`mailto:${siteConfig.contactEmail}`}
                        className="font-mono text-sm font-medium text-[#1D4ED8] hover:underline break-all"
                      >
                        {siteConfig.contactEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            <span>{t.contact.copiedEmail}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.contact.copyEmail}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t.contact.emailCta}</span>
                    </a>
                  </div>
                ) : (
                  <p className="text-sm text-[#4B525C] leading-relaxed">
                    {t.contact.emailNotConfigured}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#6C737E] pt-3 border-t border-[#E2E4E0]">
                {t.contact.socialNotice}
              </p>
            </div>
          </div>

          {/* Only render social links once real URLs are provided */}
          {activeSocialLinks.length > 0 && (
            <section
              aria-labelledby="contact-social-heading"
              className="bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <h2
                id="contact-social-heading"
                className="font-display text-xl font-semibold text-[#111315]"
              >
                {t.contact.socialHeading}
              </h2>
              <ul className="divide-y divide-[#E2E4E0]">
                {activeSocialLinks.map((social) => (
                  <li
                    key={social.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] border border-[#E2E4E0] flex items-center justify-center shrink-0">
                        <SocialIcon id={social.id} className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#111315]">
                          {social.platform}
                        </p>
                        <p className="text-xs font-mono text-[#6C737E]">
                          {social.handle}
                        </p>
                      </div>
                    </div>

                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] hover:border-[#111315] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] sm:min-h-[40px]"
                    >
                      <span>{t.social.visitProfile}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        {/* Right Column: Secure Working Zero-Cost Contact Form */}
        <section className="lg:col-span-7 bg-white border border-[#E2E4E0] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#111315]">
              {t.contact.formHeading}
            </h2>
            <p className="text-sm text-[#4B525C] leading-relaxed">{t.contact.formSubtitle}</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Honeypot anti-spam field hidden from humans */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Site web</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-[#111315]"
                >
                  {t.contact.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.contact.namePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg focus:bg-white focus:border-[#1D4ED8] transition-colors min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-[#111315]"
                >
                  {t.contact.emailFieldLabel}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.contact.emailFieldPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg focus:bg-white focus:border-[#1D4ED8] transition-colors min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-subject"
                className="block text-sm font-medium text-[#111315]"
              >
                {t.contact.subjectLabel}
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.contact.subjectPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg focus:bg-white focus:border-[#1D4ED8] transition-colors min-h-[44px]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-[#111315]"
              >
                {t.contact.messageLabel}
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.contact.messagePlaceholder}
                className="w-full px-3.5 py-2.5 text-sm text-[#111315] bg-[#F8F8F6] border border-[#E2E4E0] rounded-lg focus:bg-white focus:border-[#1D4ED8] transition-colors resize-y"
              />
            </div>

            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-xl border text-sm ${
                  feedback.type === 'success'
                    ? 'bg-[#F8F8F6] border-[#1D4ED8] text-[#111315]'
                    : 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111315] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Mail className="w-4 h-4" />
                <span>{isSubmitting ? t.contact.sending : t.contact.submitEndpoint}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyFormattedMessage}
                className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                  hasEmail || siteConfig.optionalFormEndpoint.trim().length > 0
                    ? 'text-[#111315] bg-white border border-[#E2E4E0] hover:border-[#111315]'
                    : 'text-white bg-[#111315] hover:bg-[#1D4ED8]'
                }`}
              >
                <Copy className="w-4 h-4" />
                <span>{t.contact.submitCopy}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
