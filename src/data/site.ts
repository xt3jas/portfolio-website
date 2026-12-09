export interface ExperienceItem {
  org: string;
  role: string;
  period: string;
  summary: string;
  url?: string;
}

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const SITE = {
  name: 'Tejas Shandilya',
  handle: 'xt3jas',
  title: 'Tejas Shandilya — Systems, AI Infrastructure & Hardware',
  subtitle: 'Systems, AI Infrastructure & Hardware',
  description:
    'Backend, systems, and AI infrastructure engineer studying Electronics & Instrumentation at VIT. Building voice-AI serving, GPU inference routing, persistent agents, and local-first software.',
  url: 'https://tejasshandilya.dev',
  location: 'Chandigarh / Vellore, India',
  email: 'tejas.shandilya2024@vitstudent.ac.in',
  resumePath: '/resume.pdf',
  links: {
    github: 'https://github.com/xt3jas',
    linkedin: 'https://www.linkedin.com/in/tejas-shandilya/',
  },
  gpg: {
    keyPath: '/gpg.asc',
    // Replace with your real 40-character OpenPGP fingerprint once you export public/gpg.asc
    fingerprint: '0000 0000 0000 0000 0000  0000 0000 0000 0000 0000',
    isPlaceholder: true,
  },
  nav: [
    { label: 'Writing', href: '/writing' },
    { label: 'Projects', href: '/projects' },
    { label: 'Bookshelf', href: '/bookshelf' },
    { label: 'Resume', href: '/resume.pdf', external: true },
  ] satisfies NavItem[],
  experience: [
    {
      org: 'Rumik.ai',
      role: 'Backend Engineering Intern',
      period: 'Mar 2026 – Present',
      summary:
        'Production voice-AI serving API, GPU inference traffic management, and persistent personal agents.',
    },
    {
      org: 'Lawmentum',
      role: 'Co-Founder',
      period: 'Feb 2026 – Present',
      summary:
        'Natural-language Indian case-law retrieval engine; Global Semi-Finalist, Amazon AWS AIdeas.',
    },
    {
      org: 'ACM, VIT',
      role: 'Senior Core Committee — App Domain',
      period: 'Apr 2025 – Present',
      summary:
        'Backend and API systems for campus initiatives supporting 2,000+ concurrent users.',
    },
  ] satisfies ExperienceItem[],
} as const;
