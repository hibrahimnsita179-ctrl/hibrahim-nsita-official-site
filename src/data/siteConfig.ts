import type {SiteConfig} from '../types/content';

/**
 * CONFIGURATION CENTRALE DU SITE OFFICIEL — HIBRAHIM NSITA
 * ---------------------------------------------------------------------------
 * Renseignez ici vos informations publiques définitives avant publication :
 * - `domainUrl` : votre URL publique finale (ex: 'https://votre-domaine.web.app')
 * - `contactEmail` : votre véritable adresse e-mail publique
 * - `socialLinks` : remplacez `url: ''` par l'URL exacte de chaque profil officiel
 *   (tout profil dont `url` est vide reste automatiquement masqué sur le site)
 */
export const siteConfig: SiteConfig = {
  fullName: 'Hibrahim Nsita',
  brandWordmark: 'HIBRAHIM NSITA',
  officialSignature: 'HIBRAHIM NSITA — INNOVATION, TECHNOLOGY & EDUCATION.',
  tagline: {
    fr: 'Créateur, développeur, innovateur technologique et enseignant',
    en: 'Creator, developer, technology innovator, and educator',
  },
  visionStatement: {
    fr: 'Relier la rigueur des sciences du vivant, la transmission du savoir et l’ingénierie logicielle pour concevoir des outils utiles depuis Kinshasa.',
    en: 'Connecting life sciences rigor, knowledge sharing, and software engineering to build practical tools from Kinshasa.',
  },
  location: {
    fr: 'Kinshasa, République démocratique du Congo',
    en: 'Kinshasa, Democratic Republic of the Congo',
  },
  countryCode: 'CD',
  // URL publique officielle sur GitHub Pages
  domainUrl: 'https://hibrahimnsita179-ctrl.github.io/hibrahim-nsita-official-site',
  // Adresse e-mail professionnelle officielle
  contactEmail: 'hibrahimnsitaofficial@gmail.com',
  // Optionnel (0 USD) : laissez vide pour utiliser l'envoi par messagerie / copie formatée,
  // ou renseignez un endpoint gratuit (ex: https://formspree.io/f/xxxxxx).
  optionalFormEndpoint: '',
  portrait: {
    src: '/src/assets/images/hibrahim_nsita_portrait_officiel.jpg',
    alt: {
      fr: 'Hibrahim Nsita – Portrait officiel',
      en: 'Hibrahim Nsita – Official Portrait',
    },
    caption: {
      fr: 'Hibrahim Nsita · Kinshasa, République démocratique du Congo',
      en: 'Hibrahim Nsita · Kinshasa, Democratic Republic of the Congo',
    },
  },
  // Profils sociaux officiels (tout profil dont `url` est vide reste masqué)
  socialLinks: [
    {
      id: 'youtube',
      platform: 'YouTube',
      handle: '@hibrahimnsita-q3r',
      url: 'https://youtube.com/@hibrahimnsita-q3r',
    },
    {
      id: 'facebook',
      platform: 'Facebook',
      handle: 'Hibrahim Nsita',
      url: 'https://www.facebook.com/profile.php?id=100078503422833',
    },
    {
      id: 'linkedin',
      platform: 'LinkedIn',
      handle: 'Hibrahim Nsita',
      url: '',
    },
    {
      id: 'github',
      platform: 'GitHub',
      handle: 'Hibrahim Nsita',
      url: '',
    },
    {
      id: 'x',
      platform: 'X (Twitter)',
      handle: 'Hibrahim Nsita',
      url: '',
    },
  ],
};
