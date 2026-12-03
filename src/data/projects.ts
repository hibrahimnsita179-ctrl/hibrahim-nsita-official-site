import type {Project} from '../types/content';

/**
 * PROJETS TECHNOLOGIQUES — HIBRAHIM NSITA (ÉCOSYSTÈME HIBRA)
 * ---------------------------------------------------------------------------
 * Pour ajouter un nouveau projet : ajoutez un objet dans le tableau `projects`.
 * Pour modifier les captures d'écran : modifiez le tableau `screenshots`.
 * Pour ajouter des vidéos de démonstration : ajoutez une entrée dans `videos`.
 *
 * Règle de transparence : ne jamais présenter une fonctionnalité expérimentale
 * comme définitivement validée.
 */
export const projects: Project[] = [
  {
    slug: 'hibra-voice-studio',
    name: 'HIBRA VOICE STUDIO',
    ecosystem: 'HIBRA',
    platform: 'Android',
    category: {
      fr: 'Traitement & Mastering Vocal Mobile',
      en: 'Mobile Vocal Processing & Mastering',
    },
    maturity: 'active_development',
    maturityLabel: {
      fr: 'Développement actif · Prototype itératif',
      en: 'Active Development · Iterative Prototype',
    },
    shortSummary: {
      fr: 'Application Android dédiée à l’enregistrement, au nettoyage, à l’amélioration et au mastering vocal directement sur smartphone.',
      en: 'Android application dedicated to vocal recording, cleanup, enhancement, and mastering directly on a smartphone.',
    },
    presentation: {
      fr: 'HIBRA VOICE STUDIO est une application Android conçue pour permettre aux créateurs, artistes vocaux, intervenants et enseignants d’obtenir un rendu vocal clair, équilibré et maîtrisé sans dépendre systématiquement d’un studio de bureau coûteux.',
      en: 'HIBRA VOICE STUDIO is an Android application designed to help creators, vocalists, speakers, and educators achieve clear, balanced, and mastered vocal audio without relying on expensive desktop studios.',
    },
    objective: {
      fr: 'Démocratiser la qualité audio professionnelle sur mobile Android en simplifiant la chaîne de traitement vocal tout en conservant un contrôle précis sur la clarté, la dynamique et le volume final.',
      en: 'Make clean vocal audio quality accessible on Android devices by simplifying the vocal processing chain while preserving control over clarity, dynamics, and loudness.',
    },
    features: [
      {
        label: {
          fr: 'Interface d’enregistrement et visualisation de la forme d’onde vocale',
          en: 'Recording interface and vocal waveform visualization',
        },
        status: 'implemented',
        statusLabel: {fr: 'Base fonctionnelle en cours de test', en: 'Core base under testing'},
      },
      {
        label: {
          fr: 'Chaîne de traitement vocal : égalisation, réduction de bruit et compression',
          en: 'Vocal processing chain: equalization, noise reduction, and compression',
        },
        status: 'in_progress',
        statusLabel: {fr: 'En cours d’affinage DSP', en: 'DSP refinement in progress'},
      },
      {
        label: {
          fr: 'Préréglages de mastering vocal adaptés aux prises sur microphone mobile',
          en: 'Vocal mastering presets tailored for mobile microphones',
        },
        status: 'experimental',
        statusLabel: {fr: 'Expérimental · Calibration acoustique en cours', en: 'Experimental · Acoustic calibration ongoing'},
      },
      {
        label: {
          fr: 'Export audio optimisé pour la diffusion musicale, le podcast et les cours',
          en: 'Optimized audio export for music, podcasts, and educational voiceovers',
        },
        status: 'in_progress',
        statusLabel: {fr: 'En développement', en: 'In development'},
      },
    ],
    realProgress: {
      fr: 'Le projet est actuellement en développement actif. L’architecture de l’interface et les premiers modules de traitement vocal sur Android font l’objet d’itérations et de tests techniques. Les algorithmes avancés de mastering automatique restent au stade expérimental et ne sont pas encore annoncés comme version finale publique.',
      en: 'The project is in active development. Interface architecture and core Android vocal processing modules are undergoing iterative technical testing. Automated mastering modules remain experimental and are not yet released as a final public build.',
    },
    futureEvolutions: {
      fr: [
        'Publication d’une première version bêta testable sur Android',
        'Enrichissement des profils acoustiques selon différents environnements d’enregistrement',
        'Outils pédagogiques intégrés pour guider l’utilisateur lors de la prise de voix',
      ],
      en: [
        'Release of an initial public Android beta build',
        'Expanded acoustic profiles for varied recording environments',
        'Built-in guidance to help users improve microphone placement and vocal takes',
      ],
    },
    screenshots: [
      {
        src: '/src/assets/images/project_hibra_voice_1796213526578.jpg',
        alt: {
          fr: 'Aperçu visuel de HIBRA VOICE STUDIO sur smartphone Android affichant la forme d’onde et l’égaliseur vocal',
          en: 'Visual preview of HIBRA VOICE STUDIO on an Android smartphone showing vocal waveform and equalizer',
        },
        caption: {
          fr: 'Visuel conceptuel — interface d’analyse et d’égalisation vocale HIBRA VOICE STUDIO',
          en: 'Concept visual — HIBRA VOICE STUDIO vocal analysis and equalization interface',
        },
      },
    ],
    videos: [],
    schemaCategory: 'MultimediaApplication',
    operatingSystem: 'Android',
  },
  {
    slug: 'nsita-ai',
    name: 'NSITA AI',
    ecosystem: 'HIBRA',
    platform: 'Web & Android (en conception)',
    category: {
      fr: 'Assistant Intelligent · Écosystème HIBRA',
      en: 'Intelligent Assistant · HIBRA Ecosystem',
    },
    maturity: 'experimental',
    maturityLabel: {
      fr: 'Prototype expérimental · Phase de recherche',
      en: 'Experimental Prototype · Research Phase',
    },
    shortSummary: {
      fr: 'Projet d’assistant intelligent développé sous l’identité HIBRA pour structurer la recherche, l’apprentissage et la productivité.',
      en: 'Intelligent assistant initiative developed under the HIBRA identity to support structured research, learning, and productivity.',
    },
    presentation: {
      fr: 'NSITA AI est un projet d’assistant intelligent pensé pour accompagner les étudiants, les créateurs et les professionnels dans l’organisation de leurs idées, la compréhension de sujets scientifiques ou techniques et la structuration de projets.',
      en: 'NSITA AI is an intelligent assistant project designed to help students, creators, and professionals organize ideas, explore scientific or technical topics, and structure projects.',
    },
    objective: {
      fr: 'Concevoir un assistant sobre, fiable et orienté clarté pédagogique, capable d’apporter des réponses structurées tout en évitant le superflu et l’opacité.',
      en: 'Build a restrained, reliable, and pedagogically clear assistant capable of delivering structured guidance without noise or exaggeration.',
    },
    features: [
      {
        label: {
          fr: 'Structuration conversationnelle pour la prise de notes et l’exploration thématique',
          en: 'Conversational structuring for note-taking and topic exploration',
        },
        status: 'experimental',
        statusLabel: {fr: 'Prototype expérimental', en: 'Experimental prototype'},
      },
      {
        label: {
          fr: 'Mode d’accompagnement pédagogique inspiré de l’enseignement scientifique',
          en: 'Pedagogical guidance mode inspired by science teaching methods',
        },
        status: 'experimental',
        statusLabel: {fr: 'En phase de conception', en: 'Design phase'},
      },
      {
        label: {
          fr: 'Architecture légère pensée pour fonctionner dans des environnements à faible bande passante',
          en: 'Lightweight architecture designed for low-bandwidth environments',
        },
        status: 'in_progress',
        statusLabel: {fr: 'Étude technique en cours', en: 'Technical study ongoing'},
      },
    ],
    realProgress: {
      fr: 'NSITA AI se trouve actuellement en phase de conception, d’expérimentation architecturale et d’évaluation des usages. Aucune promesse d’autonomie complète ni de déploiement grand public n’est revendiquée à ce stade : chaque module est testé de manière progressive.',
      en: 'NSITA AI is currently in the design, architectural experimentation, and use-case evaluation phase. No general availability or full autonomy claims are made at this stage.',
    },
    futureEvolutions: {
      fr: [
        'Définition de cas d’usage prioritaires pour les apprenants et enseignants francophones',
        'Intégration progressive de fiches méthodologiques en sciences et technologie',
        'Ouverture éventuelle d’un accès démonstrateur lorsque les tests de fiabilité seront concluants',
      ],
      en: [
        'Prioritizing workflows for French-speaking learners and educators',
        'Adding structured methodology guides across science and technology',
        'Opening an evaluation preview once reliability benchmarks are satisfied',
      ],
    },
    screenshots: [
      {
        src: '/src/assets/images/project_nsita_ai_1796213526692.jpg',
        alt: {
          fr: 'Aperçu visuel du projet NSITA AI illustrant un espace de réflexion et de cartes de connaissances structurées',
          en: 'Visual preview of NSITA AI showing a structured knowledge workspace',
        },
        caption: {
          fr: 'Visuel conceptuel — maquette d’étude de l’espace de travail structuré NSITA AI',
          en: 'Concept visual — design study of the NSITA AI structured workspace',
        },
      },
    ],
    videos: [],
    schemaCategory: 'UtilitiesApplication',
    operatingSystem: 'Android, Web',
  },
  {
    slug: 'rdc-connect',
    name: 'RDC CONNECT',
    ecosystem: 'HIBRA',
    platform: 'Android',
    category: {
      fr: 'Communication Locale & Technologies de Proximité',
      en: 'Local Communication & Proximity Technologies',
    },
    maturity: 'prototype',
    maturityLabel: {
      fr: 'Architecture & tests exploratoires',
      en: 'Architecture & Exploratory Testing',
    },
    shortSummary: {
      fr: 'Projet d’application Android permettant l’échange d’informations et la communication locale à courte portée via les technologies de proximité.',
      en: 'Android application project enabling local information exchange and short-range communication using proximity technologies.',
    },
    presentation: {
      fr: 'RDC CONNECT part d’un constat concret observé au quotidien : dans de nombreux contextes scolaires, communautaires ou professionnels, le besoin d’échanger rapidement des messages ou des ressources à proximité immédiate existe même lorsque la connexion Internet est instable ou indisponible.',
      en: 'RDC CONNECT addresses a practical everyday need: in many educational, community, or local work settings, people need to share messages and resources nearby even when Internet connectivity is unstable or unavailable.',
    },
    objective: {
      fr: 'Explorer et concevoir une solution Android légère de communication pair-à-pair de proximité, fiable et économe en données mobiles.',
      en: 'Explore and build a lightweight Android peer-to-peer proximity communication tool that works reliably without mobile data consumption.',
    },
    features: [
      {
        label: {
          fr: 'Découverte d’appareils Android à proximité via API locales (Wi-Fi Direct / Bluetooth / Nearby)',
          en: 'Nearby Android device discovery via local APIs (Wi-Fi Direct / Bluetooth / Nearby)',
        },
        status: 'experimental',
        statusLabel: {fr: 'Tests exploratoires en cours', en: 'Exploratory testing'},
      },
      {
        label: {
          fr: 'Échange de messages et de fichiers courts sans consommation de forfait Internet',
          en: 'Short message and file exchange without cellular data usage',
        },
        status: 'in_progress',
        statusLabel: {fr: 'En phase de prototypage', en: 'Prototyping phase'},
      },
      {
        label: {
          fr: 'Interface sobre conçue pour rester lisible sur des smartphones d’entrée et de milieu de gamme',
          en: 'Clean interface built for clarity on entry and mid-range smartphones',
        },
        status: 'in_progress',
        statusLabel: {fr: 'Spécifications UI en cours', en: 'UI specification ongoing'},
      },
    ],
    realProgress: {
      fr: 'RDC CONNECT est au stade d’architecture logicielle et d’expérimentations sur les technologies de proximité Android. Les questions de portée réelle, de stabilité multi-appareils et de gestion de la batterie sont activement étudiées avant toute annonce de disponibilité.',
      en: 'RDC CONNECT is at the software architecture and Android proximity experimentation stage. Real-world range, multi-device stability, and battery impact are actively being evaluated prior to any release announcement.',
    },
    futureEvolutions: {
      fr: [
        'Validation de la stabilité des échanges de proximité entre différentes marques Android',
        'Ajout de scénarios adaptés au partage de supports de cours en salle ou sur campus',
        'Renforcement des mécanismes de confidentialité et d’acceptation explicite des connexions locales',
      ],
      en: [
        'Validating proximity exchange stability across diverse Android hardware',
        'Adding classroom and campus document-sharing scenarios',
        'Strengthening explicit consent and privacy controls for local connections',
      ],
    },
    screenshots: [
      {
        src: '/src/assets/images/project_rdc_connect_1796213527334.jpg',
        alt: {
          fr: 'Illustration de deux smartphones Android utilisant le concept de communication de proximité RDC CONNECT',
          en: 'Illustration of two Android smartphones demonstrating the RDC CONNECT proximity concept',
        },
        caption: {
          fr: 'Visuel conceptuel — étude d’appairage et de transfert local de proximité RDC CONNECT',
          en: 'Concept visual — study of RDC CONNECT local proximity pairing and transfer',
        },
      },
    ],
    videos: [],
    schemaCategory: 'CommunicationApplication',
    operatingSystem: 'Android',
  },
];
