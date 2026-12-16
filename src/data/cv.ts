/**
 * Toàn bộ nội dung CV nằm ở file này (nguồn: PhungTheDanh_CV_EN.pdf).
 * Sửa nội dung ở đây, không cần đụng vào component.
 */

export type SkillOrbit = { id: string; label: string; color: string; skills: string[] }
export type Project = {
  title: string
  date: string
  context: string
  role: string
  bullets: string[]
  stack: string[]
  metric: { value: string; label: string }
  accent: string
  links?: { label: string; href: string }[]
}
export type Waypoint = {
  period: string
  title: string
  org: string
  summary: string
  highlights: string[]
  kind: 'work' | 'education' | 'project' | 'award' | 'next'
}

export const profile = {
  name: 'Phùng Thế Danh',
  shortName: 'Danh',
  role: 'Data Analyst Intern — Fintech & Digital Finance',
  availability: 'Available from early 2027',
  location: 'Ho Chi Minh City',
  about: [
    'Third-year Fintech student at Van Lang University, trained in Python, SQL and Power BI.',
    'I built a Python cash-flow analytics tool, led a team project on protecting personal data in AI credit scoring (ISO/IEC 27001:2022), and have spent 4+ years reading Forex and US index futures markets on my own.',
    'Now looking for a Data Analyst internship at a fintech, digital bank or financial company.',
  ],
  stats: [
    { value: 3.2, decimals: 1, suffix: ' / 4.0', label: 'GPA' },
    { value: 2, decimals: 0, suffix: '×', label: 'Merit scholarship' },
    { value: 4, decimals: 0, suffix: '+ yrs', label: 'Market analysis' },
    { value: 5, decimals: 0, suffix: '+', label: 'Prop-firm evaluations passed' },
  ],
  languages: ['Vietnamese (native)', 'English (Aptis B2)'],
  certifications: ['Microsoft Office Specialist (Word, Excel, PowerPoint)', 'Google AI Essentials'],
}

export const skillOrbits: SkillOrbit[] = [
  {
    id: 'data',
    label: 'Data & Tools',
    color: '#7fb4ff',
    skills: ['Python', 'Pandas', 'Scikit-Learn', 'SQL', 'Power BI', 'Seaborn', 'Excel (MOS)', 'Google Colab'],
  },
  {
    id: 'fintech',
    label: 'Fintech & Finance',
    color: '#f5b86b',
    skills: ['Digital banking & eKYC', 'AI credit scoring', 'Blockchain & crypto', 'Technical analysis', 'Financial markets'],
  },
  {
    id: 'security',
    label: 'Security & AI',
    color: '#c79bff',
    skills: ['ISO/IEC 27001:2022', 'Information security', 'AI literacy'],
  },
]

export const projects: Project[] = [
  {
    title: 'Protecting Customer PII in AI Credit Scoring',
    date: '12/2026',
    context: 'Information Systems Security (VLU)',
    role: 'Team of 3 — Team Lead',
    bullets: [
      'Designed a control framework protecting customer personal data in AI credit scoring for online lending, mapped to four ISO/IEC 27001:2022 Annex A controls (A.5.7, A.6.3, A.8.10, A.8.11).',
      "Assessed compliance with Vietnam's Personal Data Protection Law 2025 and Decree 356/2025/NĐ-CP, drawing on 3 real incidents.",
      'Proposed privacy-preserving ML (HMAC-SHA-256 pseudonymization, differential privacy, machine unlearning) and a 12-month PDCA rollout with KPIs.',
    ],
    stack: ['ISO/IEC 27001', 'PDPL 2025', 'Privacy-preserving ML', 'PDCA'],
    metric: { value: '4', label: 'Annex A controls mapped' },
    accent: '#c79bff',
  },
  {
    title: 'Personal Wealth Tracker',
    date: '11/2026',
    context: 'Python Applications in Finance (VLU)',
    role: 'Individual',
    bullets: [
      'Cleaned 592 real bank-statement transactions with Pandas to automate net cash-flow reports, category totals and a 70% spending-ratio alert.',
      'Segmented 394 spending transactions into 3 behavioural tiers with K-Means; a median-based forecast cut MAE by ~99K VND vs. a mean-based one.',
      'Built an interactive compound-interest simulator for savings goals.',
    ],
    stack: ['Python', 'Pandas', 'Scikit-Learn', 'Seaborn'],
    metric: { value: '−99K', label: 'VND forecast MAE' },
    accent: '#7fb4ff',
  },
]

export const waypoints: Waypoint[] = [
  {
    kind: 'work',
    period: '2022',
    title: 'Independent Market Analysis & Trading',
    org: 'Forex · US Index Futures',
    summary: 'Started analysing price action and market structure with technical analysis and historical data.',
    highlights: ['Self-directed, 4+ years'],
  },
  {
    kind: 'education',
    period: '09/2024',
    title: 'B.S. Financial Technology',
    org: 'Van Lang University · Expected 2028',
    summary: 'Databases (SQL), Financial Data Analysis, Python in Finance, Blockchain, E-payment systems, Banking, Risk Management.',
    highlights: ['GPA 3.2 / 4.0'],
  },
  {
    kind: 'award',
    period: 'Year 1 & Year 2',
    title: 'University Merit Scholarship',
    org: 'Van Lang University',
    summary: 'Awarded for two consecutive academic years.',
    highlights: ['MOS certified', 'Google AI Essentials'],
  },
  {
    kind: 'work',
    period: 'Late 2025',
    title: 'Prop-Firm Trading Evaluations',
    org: 'Topstep · Lucid · The5ers',
    summary: 'Passed 5+ evaluations following strict drawdown limits and position-sizing rules.',
    highlights: ['Risk discipline under real rules'],
  },
  {
    kind: 'project',
    period: '11/2026',
    title: 'Personal Wealth Tracker',
    org: 'Python · Pandas · K-Means',
    summary: '592 real transactions turned into automated cash-flow analytics.',
    highlights: ['Individual project'],
  },
  {
    kind: 'project',
    period: '12/2026',
    title: 'PII Protection in AI Credit Scoring',
    org: 'ISO/IEC 27001:2022',
    summary: 'Led a team of 3 to design a privacy control framework for online lending.',
    highlights: ['Team Lead'],
  },
  {
    kind: 'next',
    period: 'Early 2027',
    title: 'Next destination: Data Analyst Intern',
    org: 'Fintech · Digital bank · Financial company',
    summary: 'Ready to bring Python, SQL and market sense to a real data team.',
    highlights: ['Open to offers'],
  },
]

export const contact = {
  email: 'phungdanh200602@gmail.com',
  headline: 'Open a channel',
  note: 'Looking for a Data Analyst internship in fintech, digital banking or finance from early 2027.',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/danhphungthe' },
    { label: 'GitHub', href: 'https://github.com/phungdanh200206' },
  ],
}
