import type {Locale} from '../types/content';

export const uiTranslations = {
  fr: {
    nav: {
      biography: 'Biographie',
      projects: 'Projets',
      skills: 'Compétences',
      publications: 'Publications',
      contactCta: 'Contacter',
      homeAria: 'Retour à l’accueil de Hibrahim Nsita',
      menuOpen: 'Ouvrir le menu',
      menuClose: 'Fermer le menu',
    },
    home: {
      kicker: 'Kinshasa, République démocratique du Congo · Site officiel',
      heroHeadline: 'Hibrahim Nsita',
      heroRole: 'Créateur, développeur, innovateur technologique et enseignant',
      primaryCta: 'Découvrir les projets',
      secondaryCta: 'Lire la biographie',
      domainsHeading: 'Domaines d’activité',
      domainsLead: 'Une approche transversale reliant sciences du vivant, pédagogie et ingénierie logicielle.',
      domains: [
        {
          index: '01',
          title: 'Biologie médicale & enseignement',
          description:
            'Formation en biologie médicale et pratique de l’enseignement des sciences de la vie et de la Terre, guidées par la clarté et la méthode.',
        },
        {
          index: '02',
          title: 'Développement Android & audio',
          description:
            'Conception d’applications mobiles utiles sur Android, dont le traitement et le mastering vocal avec HIBRA VOICE STUDIO.',
        },
        {
          index: '03',
          title: 'Intelligence artificielle & innovation',
          description:
            'Exploration appliquée de l’intelligence artificielle (NSITA AI) et des échanges locaux hors ligne (RDC CONNECT).',
        },
      ],
      projectsHeading: 'Projets technologiques principaux',
      projectsLead:
        'Travaux développés sous l’identité HIBRA, présentés avec leur état réel d’avancement.',
      allProjectsLink: 'Voir tous les projets',
      projectDetailLink: 'Explorer la fiche complète',
      publicationsHeading: 'Publications récentes',
      allPublicationsLink: 'Toutes les publications',
      publicationsEmpty:
        'Espace éditorial en préparation : les premières publications validées apparaîtront ici.',
      professionalContactKicker: 'Contact professionnel',
      closingTitle: 'Échanger autour d’un projet ou d’une collaboration',
      closingBody:
        'Disponible pour des échanges académiques, pédagogiques, technologiques ou entrepreneuriaux depuis Kinshasa.',
      emailCta: 'Me contacter par e-mail',
      closingCta: 'Accéder à la page contact',
    },
    biography: {
      kicker: 'Identité & Parcours authentique',
      title: 'Biographie de Hibrahim Nsita',
      lead: 'Un parcours construit entre la rigueur scientifique de la biologie médicale, la pédagogie des sciences et la création logicielle à Kinshasa.',
      workspaceCaption:
        'De la méthode scientifique et de l’enseignement des SVT vers la conception d’outils numériques adaptés aux réalités de terrain.',
      focusHeading: 'Axes clés',
      ctaProjects: 'Consulter les projets technologiques',
      ctaSkills: 'Voir les compétences',
    },
    projects: {
      kicker: 'Écosystème HIBRA · Ingénierie & Prototypage',
      title: 'Projets technologiques',
      lead: 'Chaque projet ci-dessous détaille son objectif, ses fonctionnalités, son état réel d’avancement, ses visuels modifiables et ses évolutions futures, sans surévaluer les modules expérimentaux.',
      filterAll: 'Tous les projets',
      presentationLabel: 'Présentation',
      objectiveLabel: 'Objectif',
      featuresLabel: 'Fonctionnalités & niveau de maturité',
      progressLabel: 'État réel d’avancement',
      screenshotsLabel: 'Captures & aperçus modifiables',
      videosLabel: 'Vidéos de démonstration',
      videosEmpty:
        'Aucune vidéo de démonstration publiée pour le moment. L’architecture est prête pour accueillir des vidéos dès validation des prochaines étapes.',
      futureLabel: 'Évolutions futures envisagées',
      backToList: 'Retour à l’ensemble des projets',
      viewProject: 'Ouvrir la fiche détaillée',
      statusLabels: {
        implemented: 'Base implémentée',
        in_progress: 'En cours de développement',
        experimental: 'Expérimental',
      },
    },
    skills: {
      kicker: 'Savoir-faire & Recherche',
      title: 'Compétences & domaines d’intérêt',
      lead: 'Une distinction transparente entre les compétences professionnelles issues de la formation et de la pratique, et les domaines d’exploration technologique en développement actif.',
      filterAll: 'Tout afficher',
      filterPro: 'Compétences professionnelles',
      filterInterest: 'Domaines d’intérêt & d’exploration',
      proSectionTitle: 'Compétences professionnelles et socle de pratique',
      proSectionSubtitle:
        'Disciplines appuyées par la formation académique, l’expérience d’enseignement ou la pratique technique régulière.',
      interestSectionTitle: 'Domaines d’intérêt et d’exploration technologique',
      interestSectionSubtitle:
        'Axes de recherche appliquée, de veille et de prototypage continu autour de l’IA et de l’innovation.',
      pillarsLabel: 'Champs d’application',
    },
    publications: {
      kicker: 'Articles, Recherches & Analyses',
      title: 'Publications',
      lead: 'Articles de fond, idées innovantes, notes de recherche, analyses technologiques et actualités officielles de Hibrahim Nsita.',
      allCategories: 'Toutes',
      categories: {
        article: 'Articles',
        'idee-innovante': 'Idées innovantes',
        recherche: 'Projets de recherche',
        'analyse-tech': 'Analyses technologiques',
        actualite: 'Actualités',
      },
      readTimeUnit: 'min de lecture',
      readArticle: 'Lire la publication',
      backToList: 'Retour aux publications',
      relatedProject: 'Projet associé',
      emptyFilter: 'Aucune publication dans cette catégorie pour le moment.',
      noPublished:
        'Aucune publication publiée pour le moment. Les articles et analyses apparaîtront ici dès leur validation.',
    },
    contact: {
      kicker: 'Prise de contact officielle',
      title: 'Contacter Hibrahim Nsita',
      lead: 'Pour toute demande liée à l’enseignement des sciences, au développement Android, aux projets HIBRA ou à une collaboration depuis Kinshasa et à l’international.',
      directInfoHeading: 'Contact professionnel',
      locationLabel: 'Localisation générale',
      emailLabel: 'Adresse e-mail professionnelle',
      emailNotConfigured:
        'Emplacement prévu pour l’adresse e-mail professionnelle (à renseigner dans src/data/siteConfig.ts).',
      emailCta: 'Me contacter par e-mail',
      copyEmail: 'Copier l’adresse',
      copiedEmail: 'Adresse copiée',
      socialHeading: 'Retrouvez-moi sur les réseaux sociaux',
      socialNotice:
        'Aucune donnée personnelle confidentielle n’est exposée publiquement sur ce site.',
      formHeading: 'Envoyer un message structuré',
      formSubtitle:
        'Envoyez directement votre message dans la boîte de réception privée de Hibrahim Nsita ou copiez le message formaté.',
      nameLabel: 'Nom complet',
      namePlaceholder: 'Votre nom ou organisation',
      emailFieldLabel: 'Votre adresse e-mail',
      emailFieldPlaceholder: 'nom@exemple.com',
      subjectLabel: 'Objet du message',
      subjectPlaceholder: 'Ex : Collaboration technologique, enseignement, question sur HIBRA',
      messageLabel: 'Message',
      messagePlaceholder: 'Présentez brièvement votre demande...',
      submitOpenMail: 'Préparer l’envoi par e-mail',
      submitCopy: 'Copier le message formaté',
      submitEndpoint: 'Envoyer le message',
      sending: 'Envoi en cours...',
      validationError: 'Veuillez renseigner tous les champs avec une adresse e-mail valide.',
      mailPreparedSuccess:
        'Votre client de messagerie a été sollicité avec les informations pré-remplies. Vous pouvez aussi copier le message ci-dessous.',
      copyMessageSuccess: 'Message complet copié dans le presse-papier.',
      endpointSuccess: 'Votre message a bien été transmis.',
      endpointError:
        'L’envoi direct a rencontré une erreur. Utilisez le bouton d’envoi par messagerie ou copiez le message.',
    },
    social: {
      heading: 'Retrouvez-moi sur les réseaux sociaux',
      lead: 'Suivez mes présentations de projets, vidéos et actualités officielles sur mes profils vérifiés.',
      visitProfile: 'Visiter le profil',
      descriptions: {
        youtube: 'Vidéos, démonstrations technologiques et présentations.',
        facebook: 'Actualités officielles, échanges et publications.',
      },
    },
    footer: {
      navigationTitle: 'Navigation',
      projectsTitle: 'Projets HIBRA',
      languageLabel: 'Langue',
      rights: 'Site personnel officiel de Hibrahim Nsita.',
      locationNote: 'Kinshasa, République démocratique du Congo.',
    },
    notFound: {
      title: 'Page introuvable',
      description: 'L’adresse demandée ne correspond à aucune page du site officiel de Hibrahim Nsita.',
      backHome: 'Revenir à l’accueil',
    },
  },
  en: {
    nav: {
      biography: 'Biography',
      projects: 'Projects',
      skills: 'Skills',
      publications: 'Publications',
      contactCta: 'Contact',
      homeAria: 'Back to Hibrahim Nsita home page',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    home: {
      kicker: 'Kinshasa, Democratic Republic of the Congo · Official Website',
      heroHeadline: 'Hibrahim Nsita',
      heroRole: 'Creator, developer, technology innovator, and educator',
      primaryCta: 'Explore Projects',
      secondaryCta: 'Read Biography',
      domainsHeading: 'Core Areas of Focus',
      domainsLead: 'A cross-disciplinary practice connecting life sciences, pedagogy, and software engineering.',
      domains: [
        {
          index: '01',
          title: 'Medical Biology & Teaching',
          description:
            'Training in medical biology and experience teaching Life and Earth Sciences, grounded in clarity and scientific rigor.',
        },
        {
          index: '02',
          title: 'Android & Audio Engineering',
          description:
            'Building practical Android software, including vocal processing and mastering with HIBRA VOICE STUDIO.',
        },
        {
          index: '03',
          title: 'Artificial Intelligence & Innovation',
          description:
            'Applied exploration of intelligent assistance (NSITA AI) and offline-first local exchange (RDC CONNECT).',
        },
      ],
      projectsHeading: 'Featured Technology Projects',
      projectsLead:
        'Initiatives developed under the HIBRA identity, presented with transparent current progress.',
      allProjectsLink: 'View all projects',
      projectDetailLink: 'Read full project brief',
      publicationsHeading: 'Recent Publications',
      allPublicationsLink: 'All publications',
      publicationsEmpty:
        'Editorial space ready: validated publications will appear here soon.',
      professionalContactKicker: 'Professional Contact',
      closingTitle: 'Start a conversation or collaboration',
      closingBody:
        'Open to academic, educational, technological, and entrepreneurial exchanges from Kinshasa.',
      emailCta: 'Contact me by email',
      closingCta: 'Go to Contact page',
    },
    biography: {
      kicker: 'Identity & Authentic Journey',
      title: 'Biography of Hibrahim Nsita',
      lead: 'A path shaped by medical biology training, science teaching experience, and independent software creation in Kinshasa.',
      workspaceCaption:
        'Bridging scientific methodology and science education with practical software design.',
      focusHeading: 'Key Pillars',
      ctaProjects: 'Explore Technology Projects',
      ctaSkills: 'View Skills',
    },
    projects: {
      kicker: 'HIBRA Ecosystem · Engineering & Prototyping',
      title: 'Technology Projects',
      lead: 'Each project outlines its purpose, capabilities, actual development status, editable visuals, and future roadmap—without overstating experimental features.',
      filterAll: 'All Projects',
      presentationLabel: 'Overview',
      objectiveLabel: 'Objective',
      featuresLabel: 'Features & Maturity Level',
      progressLabel: 'Actual Development Progress',
      screenshotsLabel: 'Editable Screenshots & Previews',
      videosLabel: 'Demo Videos',
      videosEmpty:
        'No demo video published yet. The architecture is ready to host demonstration videos as milestones are completed.',
      futureLabel: 'Planned Future Evolutions',
      backToList: 'Back to all projects',
      viewProject: 'Open project brief',
      statusLabels: {
        implemented: 'Core base built',
        in_progress: 'In development',
        experimental: 'Experimental',
      },
    },
    skills: {
      kicker: 'Expertise & Exploration',
      title: 'Skills & Areas of Interest',
      lead: 'A transparent distinction between established professional competencies and active areas of technological research and interest.',
      filterAll: 'Show All',
      filterPro: 'Professional Skills',
      filterInterest: 'Interests & Exploration',
      proSectionTitle: 'Professional Skills & Core Practice',
      proSectionSubtitle:
        'Disciplines grounded in formal training, classroom teaching, or sustained technical work.',
      interestSectionTitle: 'Areas of Interest & Technological Exploration',
      interestSectionSubtitle:
        'Ongoing research, prototyping, and strategic exploration in AI and local innovation.',
      pillarsLabel: 'Focus Areas',
    },
    publications: {
      kicker: 'Articles, Research & Insights',
      title: 'Publications',
      lead: 'Essays, innovative concepts, research notes, technology analyses, and official updates by Hibrahim Nsita.',
      allCategories: 'All',
      categories: {
        article: 'Articles',
        'idee-innovante': 'Innovative Ideas',
        recherche: 'Research Projects',
        'analyse-tech': 'Tech Analyses',
        actualite: 'Updates',
      },
      readTimeUnit: 'min read',
      readArticle: 'Read publication',
      backToList: 'Back to publications',
      relatedProject: 'Related project',
      emptyFilter: 'No publications in this category yet.',
      noPublished:
        'No publications have been published yet. Validated articles and analyses will appear here soon.',
    },
    contact: {
      kicker: 'Official Inquiries',
      title: 'Contact Hibrahim Nsita',
      lead: 'For inquiries regarding science education, Android engineering, HIBRA initiatives, or collaborations from Kinshasa and internationally.',
      directInfoHeading: 'Professional Contact',
      locationLabel: 'General Location',
      emailLabel: 'Professional Email',
      emailNotConfigured:
        'Dedicated slot for the professional email address (to be configured in src/data/siteConfig.ts).',
      emailCta: 'Contact me by email',
      copyEmail: 'Copy email',
      copiedEmail: 'Email copied',
      socialHeading: 'Find me on social media',
      socialNotice: 'No confidential personal information is publicly displayed on this website.',
      formHeading: 'Send a Structured Message',
      formSubtitle:
        'Send your inquiry directly to Hibrahim Nsita’s private inbox or copy the formatted message.',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your name or organization',
      emailFieldLabel: 'Your Email Address',
      emailFieldPlaceholder: 'name@example.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'E.g. Technology collaboration, education, HIBRA inquiry',
      messageLabel: 'Message',
      messagePlaceholder: 'Briefly describe your inquiry...',
      submitOpenMail: 'Open in Email App',
      submitCopy: 'Copy Formatted Message',
      submitEndpoint: 'Send Message',
      sending: 'Sending...',
      validationError: 'Please complete all fields with a valid email address.',
      mailPreparedSuccess:
        'Your email client was triggered with the pre-filled message. You can also copy the text directly.',
      copyMessageSuccess: 'Formatted message copied to clipboard.',
      endpointSuccess: 'Your message has been sent.',
      endpointError: 'Direct submission failed. Please use your email app or copy the formatted message.',
    },
    social: {
      heading: 'Find me on social media',
      lead: 'Follow project presentations, videos, and official updates on my verified profiles.',
      visitProfile: 'Visit profile',
      descriptions: {
        youtube: 'Videos, technology demonstrations, and presentations.',
        facebook: 'Official updates, discussions, and posts.',
      },
    },
    footer: {
      navigationTitle: 'Navigation',
      projectsTitle: 'HIBRA Projects',
      languageLabel: 'Language',
      rights: 'Official personal website of Hibrahim Nsita.',
      locationNote: 'Kinshasa, Democratic Republic of the Congo.',
    },
    notFound: {
      title: 'Page Not Found',
      description: 'The requested URL does not match any page on Hibrahim Nsita’s official website.',
      backHome: 'Return Home',
    },
  },
} as const;

export function getUiText(locale: Locale) {
  return uiTranslations[locale];
}
