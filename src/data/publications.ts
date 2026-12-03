import type {Publication} from '../types/content';

/**
 * PUBLICATIONS — HIBRAHIM NSITA
 * ---------------------------------------------------------------------------
 * Chaque entrée génère automatiquement une URL permanente (/publications/<slug>),
 * un titre <h1> indexable, des métadonnées SEO dédiées, une entrée dans le
 * sitemap et des données structurées Schema.org Article.
 *
 * Pour ajouter un nouvel article, une idée innovante, une analyse ou une
 * actualité : ajoutez simplement un objet en haut de ce tableau.
 */
export const publications: Publication[] = [
  {
    slug: 'lancement-du-site-officiel-hibrahim-nsita',
    status: 'draft',
    category: 'actualite',
    categoryLabel: {
      fr: 'Actualité officielle',
      en: 'Official Update',
    },
    title: {
      fr: 'Ouverture du site personnel officiel de Hibrahim Nsita',
      en: 'Launch of Hibrahim Nsita’s Official Personal Website',
    },
    summary: {
      fr: 'Présentation du point de référence numérique officiel regroupant le parcours, les projets technologiques HIBRA et les publications de Hibrahim Nsita à Kinshasa.',
      en: 'Introducing the official digital reference hub bringing together Hibrahim Nsita’s background, HIBRA technology projects, and publications from Kinshasa.',
    },
    publishedAt: '2026-12-01',
    readingTimeMinutes: 3,
    sections: [
      {
        heading: {
          fr: 'Un centre d’information fiable et structuré',
          en: 'A reliable and structured information hub',
        },
        paragraphs: {
          fr: [
            'Ce site a été conçu comme l’espace de référence officiel permettant à toute personne — lecteur, partenaire, institution ou moteur de recherche — de consulter des informations vérifiées sur l’identité, le parcours et les travaux de Hibrahim Nsita.',
            'L’objectif est de présenter chaque activité avec précision : une formation en biologie médicale, une expérience dans l’enseignement des sciences de la vie et de la Terre, ainsi qu’un engagement actif dans le développement d’applications Android, l’audio numérique et l’exploration de l’intelligence artificielle.',
          ],
          en: [
            'This website serves as an official reference point allowing readers, partners, institutions, and search engines to access verified information about Hibrahim Nsita’s identity, background, and work.',
            'Each area is presented accurately: training in medical biology, experience teaching Life and Earth Sciences, and active work in Android application development, digital audio, and artificial intelligence exploration.',
          ],
        },
      },
      {
        heading: {
          fr: 'Transparence sur l’avancement des projets',
          en: 'Transparency on project progress',
        },
        paragraphs: {
          fr: [
            'Plutôt que d’annoncer des promesses exagérées, chaque projet présenté ici — HIBRA VOICE STUDIO, NSITA AI et RDC CONNECT — décrit clairement ses objectifs, ses fonctionnalités en cours de construction, son état réel d’avancement et ses perspectives d’évolution.',
          ],
          en: [
            'Rather than overstating claims, each project featured here—HIBRA VOICE STUDIO, NSITA AI, and RDC CONNECT—clearly states its goals, work in progress, actual development status, and future roadmap.',
          ],
        },
      },
    ],
  },
  {
    slug: 'pourquoi-relier-biologie-sciences-et-technologie-a-kinshasa',
    status: 'draft',
    category: 'article',
    categoryLabel: {
      fr: 'Article',
      en: 'Article',
    },
    title: {
      fr: 'Pourquoi relier biologie médicale, enseignement et technologie depuis Kinshasa',
      en: 'Why Connecting Medical Biology, Education, and Technology from Kinshasa Matters',
    },
    summary: {
      fr: 'Réflexion sur la complémentarité entre la rigueur des sciences du vivant, la pédagogie des SVT et la création d’outils numériques utiles.',
      en: 'Reflections on the synergy between life sciences rigor, science education, and building practical digital tools.',
    },
    publishedAt: '2026-11-18',
    readingTimeMinutes: 5,
    sections: [
      {
        heading: {
          fr: 'La méthode scientifique au service du code',
          en: 'Scientific method applied to software',
        },
        paragraphs: {
          fr: [
            'On oppose parfois les sciences du vivant au développement logiciel. Pourtant, la formation en biologie médicale enseigne une discipline essentielle : comprendre un système complexe par l’observation, isoler les variables et vérifier chaque hypothèse avant de conclure.',
            'Lorsqu’on conçoit une application mobile ou un outil d’assistance numérique, cette même exigence évite les interfaces confuses et les fonctionnalités inutiles.',
          ],
          en: [
            'Life sciences and software engineering are often viewed as separate worlds. Yet training in medical biology builds a vital discipline: understanding complex systems through observation, isolating variables, and verifying every hypothesis.',
            'When designing a mobile application or digital tool, that same rigor prevents cluttered interfaces and unnecessary features.',
          ],
        },
      },
      {
        heading: {
          fr: 'Enseigner pour mieux concevoir',
          en: 'Teaching as a foundation for better design',
        },
        paragraphs: {
          fr: [
            'L’expérience dans l’enseignement des sciences de la vie et de la Terre impose une recherche permanente de clarté. Si une explication n’est pas comprise par l’élève, le problème vient rarement de l’élève seul ; il vient souvent de la structure du message.',
            'Concevoir des produits technologiques à Kinshasa implique la même responsabilité : créer des outils compréhensibles, économes en ressources et directement adaptés aux besoins réels des utilisateurs.',
          ],
          en: [
            'Teaching Life and Earth Sciences demands constant clarity. When a concept fails to land, the structure of the explanation often needs improvement.',
            'Building technology from Kinshasa carries the same responsibility: crafting understandable, resource-conscious tools tailored to real user needs.',
          ],
        },
      },
    ],
  },
  {
    slug: 'concevoir-hibra-voice-studio-sur-android-contraintes-et-vision',
    status: 'draft',
    category: 'recherche',
    categoryLabel: {
      fr: 'Projet de recherche',
      en: 'Research Note',
    },
    title: {
      fr: 'HIBRA VOICE STUDIO : défis techniques du traitement vocal sur smartphone Android',
      en: 'HIBRA VOICE STUDIO: Technical Challenges of Vocal Processing on Android',
    },
    summary: {
      fr: 'Notes de conception sur l’amélioration de la clarté vocale, la gestion de la latence et l’ergonomie du mastering sur appareils Android.',
      en: 'Design notes on improving vocal clarity, managing latency, and crafting mastering ergonomics on Android devices.',
    },
    publishedAt: '2026-11-04',
    readingTimeMinutes: 4,
    relatedProjectSlug: 'hibra-voice-studio',
    coverImage: {
      src: '/src/assets/images/project_hibra_voice_1796213526578.jpg',
      alt: {
        fr: 'Interface d’égalisation et de forme d’onde vocale sur smartphone Android pour HIBRA VOICE STUDIO',
        en: 'Vocal waveform and equalizer interface on Android for HIBRA VOICE STUDIO',
      },
    },
    sections: [
      {
        heading: {
          fr: 'Le contexte acoustique du créateur mobile',
          en: 'The mobile creator’s acoustic reality',
        },
        paragraphs: {
          fr: [
            'Sur le terrain, de nombreux créateurs, chanteurs et enseignants enregistrent leurs voix dans des pièces non traitées acoustiquement, avec un simple microphone de smartphone. Les problèmes récurrents sont connus : bruit de fond ambiant, résonances de pièce et écarts importants de volume.',
            'HIBRA VOICE STUDIO vise à rassembler les étapes essentielles — nettoyage, égalisation, contrôle dynamique et mise à niveau finale — dans un flux mobile compréhensible.',
          ],
          en: [
            'In everyday practice, many creators, vocalists, and educators record in untreated rooms using a smartphone microphone. Common issues include ambient noise, room resonances, and uneven loudness.',
            'HIBRA VOICE STUDIO aims to unify essential stages—cleanup, EQ, dynamic control, and final loudness leveling—in a clear mobile workflow.',
          ],
        },
      },
      {
        heading: {
          fr: 'Prudence sur les modules expérimentaux',
          en: 'Cautious iteration on experimental modules',
        },
        paragraphs: {
          fr: [
            'Le traitement audio sur un parc hétérogène de téléphones Android demande de tester soigneusement la charge processeur et la qualité des convertisseurs micro. C’est pourquoi les fonctions avancées d’automatisation du mastering restent clairement classées comme expérimentales jusqu’à validation complète sur appareils réels.',
          ],
          en: [
            'Audio processing across diverse Android hardware requires careful testing of CPU load and microphone behavior. That is why automated mastering presets remain explicitly marked experimental until validated across real devices.',
          ],
        },
      },
    ],
  },
  {
    slug: 'communication-de-proximite-enjeux-locaux-rdc-connect',
    status: 'draft',
    category: 'analyse-tech',
    categoryLabel: {
      fr: 'Analyse technologique',
      en: 'Technology Analysis',
    },
    title: {
      fr: 'Communication de proximité sur Android : pourquoi explorer le hors-ligne avec RDC CONNECT',
      en: 'Proximity Communication on Android: Exploring Offline-First Exchange with RDC CONNECT',
    },
    summary: {
      fr: 'Analyse des besoins de communication locale à courte portée sans dépendance constante aux données mobiles ou aux serveurs distants.',
      en: 'Analysis of short-range local communication needs without constant reliance on cellular data or remote servers.',
    },
    publishedAt: '2026-10-22',
    readingTimeMinutes: 4,
    relatedProjectSlug: 'rdc-connect',
    coverImage: {
      src: '/src/assets/images/project_rdc_connect_1796213527334.jpg',
      alt: {
        fr: 'Deux smartphones Android reliés par technologie de proximité pour RDC CONNECT',
        en: 'Two Android smartphones exchanging data via proximity technology for RDC CONNECT',
      },
    },
    sections: [
      {
        heading: {
          fr: 'Réduire la friction d’accès au partage local',
          en: 'Reducing friction in local sharing',
        },
        paragraphs: {
          fr: [
            'Lorsque deux personnes se trouvent dans la même salle de classe, le même atelier ou le même quartier, faire transiter un court message ou un document par un serveur distant n’est pas toujours nécessaire — ni économique lorsque la connexion mobile est coûteuse ou saturée.',
            'RDC CONNECT explore l’usage des protocoles de proximité Android pour faciliter ces échanges directs tout en maîtrisant les autorisations système et la consommation énergétique.',
          ],
          en: [
            'When two people are in the same classroom, workshop, or neighborhood, routing a short message or document through a remote server is not always necessary—nor cost-effective when mobile data is constrained.',
            'RDC CONNECT explores Android proximity protocols to support direct local exchange while managing system permissions and battery efficiency.',
          ],
        },
      },
    ],
  },
  {
    slug: 'exploration-ia-avec-nsita-ai-principes-de-fiabilite',
    status: 'draft',
    category: 'idee-innovante',
    categoryLabel: {
      fr: 'Idée innovante',
      en: 'Innovative Idea',
    },
    title: {
      fr: 'NSITA AI : concevoir un assistant intelligent utile sans céder aux effets de mode',
      en: 'NSITA AI: Designing a Practical Intelligent Assistant Beyond the Hype',
    },
    summary: {
      fr: 'Principes directeurs derrière l’initiative NSITA AI : sobriété technique, utilité pédagogique et transparence sur les limites des modèles.',
      en: 'Guiding principles behind the NSITA AI initiative: technical restraint, educational value, and honesty about model boundaries.',
    },
    publishedAt: '2026-10-08',
    readingTimeMinutes: 4,
    relatedProjectSlug: 'nsita-ai',
    coverImage: {
      src: '/src/assets/images/project_nsita_ai_1796213526692.jpg',
      alt: {
        fr: 'Maquette conceptuelle de l’interface minimaliste NSITA AI sur tablette et smartphone',
        en: 'Concept mockup of the minimalist NSITA AI interface on tablet and smartphone',
      },
    },
    sections: [
      {
        heading: {
          fr: 'L’intelligence artificielle comme outil de structuration',
          en: 'Artificial intelligence as a structuring tool',
        },
        paragraphs: {
          fr: [
            'Un assistant intelligent n’a pas vocation à remplacer l’esprit critique d’un enseignant, d’un chercheur ou d’un créateur. Dans la réflexion qui guide NSITA AI, l’outil doit avant tout aider à clarifier des idées, organiser des plans de travail et explorer des concepts pas à pas.',
            'Cette approche privilégie la fiabilité et l’honnêteté intellectuelle : indiquer ce qui est vérifié, ce qui reste une hypothèse et ce qui nécessite une source humaine.',
          ],
          en: [
            'An intelligent assistant should not replace the critical thinking of an educator, researcher, or creator. Within NSITA AI’s design philosophy, the tool should help clarify ideas, organize workflows, and explore concepts step by step.',
            'This approach prioritizes reliability and intellectual honesty: distinguishing verified facts from hypotheses that require human review.',
          ],
        },
      },
    ],
  },
];
