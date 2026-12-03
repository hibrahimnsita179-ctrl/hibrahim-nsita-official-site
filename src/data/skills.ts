import type {SkillDomain} from '../types/content';

/**
 * COMPÉTENCES & DOMAINES D'INTÉRÊT — HIBRAHIM NSITA
 * Distinction claire entre :
 * - 'professional' : compétences professionnelles et socle de pratique
 * - 'interest'     : domaines d'intérêt, de recherche et d'exploration active
 */
export const skillDomains: SkillDomain[] = [
  {
    id: 'biologie-medicale',
    group: 'professional',
    title: {
      fr: 'Biologie médicale',
      en: 'Medical Biology',
    },
    subtitle: {
      fr: 'Compétence de formation · Socle scientifique',
      en: 'Academic Training · Scientific Foundation',
    },
    description: {
      fr: 'Formation en biologie médicale apportant une maîtrise des fondements biologiques, du raisonnement clinique et analytique ainsi que de la méthodologie scientifique.',
      en: 'Training in medical biology providing mastery of biological fundamentals, analytical reasoning, and scientific methodology.',
    },
    focusAreas: {
      fr: [
        'Culture scientifique et rigueur d’analyse',
        'Compréhension des systèmes biologiques et cellulaires',
        'Lecture critique de données et protocoles',
      ],
      en: [
        'Scientific culture and analytical rigor',
        'Understanding of biological and cellular systems',
        'Critical review of scientific data and protocols',
      ],
    },
  },
  {
    id: 'enseignement-sciences',
    group: 'professional',
    title: {
      fr: 'Enseignement des sciences',
      en: 'Science Education',
    },
    subtitle: {
      fr: 'Compétence professionnelle · Sciences de la vie et de la Terre',
      en: 'Professional Experience · Life and Earth Sciences',
    },
    description: {
      fr: 'Expérience pratique dans l’enseignement des sciences de la vie et de la Terre : préparation de séquences pédagogiques, explication claire de concepts complexes et accompagnement des élèves.',
      en: 'Practical experience teaching Life and Earth Sciences: lesson planning, clear explanation of complex topics, and student guidance.',
    },
    focusAreas: {
      fr: [
        'Didactique des sciences de la vie et de la Terre (SVT)',
        'Vulgarisation claire et structuration de cours',
        'Conception de supports pédagogiques accessibles',
      ],
      en: [
        'Life and Earth Sciences pedagogy',
        'Clear scientific communication and lesson design',
        'Creation of accessible learning materials',
      ],
    },
  },
  {
    id: 'developpement-android',
    group: 'professional',
    title: {
      fr: 'Développement d’applications Android',
      en: 'Android Application Development',
    },
    subtitle: {
      fr: 'Pratique technique · Conception & prototypage mobile',
      en: 'Technical Practice · Mobile Design & Prototyping',
    },
    description: {
      fr: 'Conception et développement d’applications Android orientées utilité concrète, notamment pour le traitement audio (HIBRA VOICE STUDIO) et la communication de proximité (RDC CONNECT).',
      en: 'Design and development of practical Android applications, including vocal audio processing (HIBRA VOICE STUDIO) and proximity communication (RDC CONNECT).',
    },
    focusAreas: {
      fr: [
        'Architecture d’applications Android centrées utilisateur',
        'Optimisation pour appareils mobiles grand public',
        'Gestion de flux audio et communication locale',
      ],
      en: [
        'User-focused Android application architecture',
        'Optimization for everyday mobile devices',
        'Audio pipelines and local device communication',
      ],
    },
  },
  {
    id: 'production-musicale-audio',
    group: 'professional',
    title: {
      fr: 'Production musicale et technologies audio',
      en: 'Music Production & Audio Technologies',
    },
    subtitle: {
      fr: 'Pratique créative & technique · Traitement vocal',
      en: 'Creative & Technical Practice · Vocal Processing',
    },
    description: {
      fr: 'Maîtrise des principes de prise de son vocale, de nettoyage audio, d’égalisation, de compression et de mastering, appliquée directement au projet HIBRA VOICE STUDIO.',
      en: 'Practical mastery of vocal recording, audio cleanup, equalization, compression, and mastering, applied directly to HIBRA VOICE STUDIO.',
    },
    focusAreas: {
      fr: [
        'Chaîne de traitement et d’amélioration vocale',
        'Égalisation, dynamique et équilibrage fréquentiel',
        'Accessibilité du mastering sur appareil mobile',
      ],
      en: [
        'Vocal processing and enhancement chains',
        'Equalization, dynamics, and tonal balance',
        'Accessible mobile mastering workflows',
      ],
    },
  },
  {
    id: 'intelligence-artificielle',
    group: 'interest',
    title: {
      fr: 'Intelligence artificielle',
      en: 'Artificial Intelligence',
    },
    subtitle: {
      fr: 'Domaine d’exploration active · Projet NSITA AI',
      en: 'Active Exploration · NSITA AI Initiative',
    },
    description: {
      fr: 'Exploration des architectures d’assistants intelligents, de la structuration de requêtes et des cas d’usage adaptés à l’éducation, à la productivité et au contexte francophone.',
      en: 'Exploration of intelligent assistant architectures, prompt structuring, and practical applications for education and productivity.',
    },
    focusAreas: {
      fr: [
        'Prototypage d’interfaces d’assistance conversationnelle',
        'Fiabilité des réponses et réduction des approximations',
        'Applications éducatives et outils d’aide à la réflexion',
      ],
      en: [
        'Conversational assistant interface prototyping',
        'Answer reliability and accuracy discipline',
        'Educational and thinking-aid applications',
      ],
    },
  },
  {
    id: 'innovation-technologique',
    group: 'interest',
    title: {
      fr: 'Innovation technologique',
      en: 'Technology Innovation',
    },
    subtitle: {
      fr: 'Domaine d’intérêt stratégique · Entrepreneuriat & écosystème HIBRA',
      en: 'Strategic Interest · Entrepreneurship & HIBRA Ecosystem',
    },
    description: {
      fr: 'Veille technologique, conception de produits numériques adaptés aux réalités de Kinshasa et de la RDC, et structuration progressive de projets indépendants.',
      en: 'Technology research, product design adapted to realities in Kinshasa and DRC, and progressive structuring of independent initiatives.',
    },
    focusAreas: {
      fr: [
        'Identification de besoins locaux à fort impact numérique',
        'Conception frugale et architectures sans dépendance coûteuse',
        'Vision produit à long terme sous l’identité HIBRA',
      ],
      en: [
        'Identifying high-impact local digital needs',
        'Frugal engineering without expensive dependencies',
        'Long-term product vision under the HIBRA brand',
      ],
    },
  },
];
