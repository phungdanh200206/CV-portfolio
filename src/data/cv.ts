/**
 * Toàn bộ nội dung CV (EN + VI) nằm ở file này (nguồn: PhungTheDanh_CV_EN.pdf).
 * Sửa nội dung ở đây, không cần đụng vào component. Component lấy dữ liệu
 * theo ngôn ngữ hiện tại qua hook useCV() trong src/i18n/useCV.ts.
 */
import type { Lang } from '../i18n/lang'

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

export type Stat = { value: number; decimals: number; suffix: string; label: string }
export type CV = {
  hero: {
    eyebrow: string
    nameLines: string[]
    /** chỉ số dòng tên được tô gradient vàng (tên gọi Danh) */
    nameAccent: number
    title: string; role: string; scrollCue: string }
  profile: {
    name: string
    shortName: string
    role: string
    availability: string
    location: string
    about: string[]
    stats: Stat[]
    languages: string[]
    certifications: string[]
  }
  skillOrbits: SkillOrbit[]
  projects: Project[]
  waypoints: Waypoint[]
  contact: { email: string; headline: string; note: string; links: { label: string; href: string }[] }
  ui: {
    nav: { top: string; about: string; skills: string; projects: string; experience: string; contact: string }
    heads: Record<'about' | 'skills' | 'projects' | 'experience' | 'contact', { kicker: string; title: string }>
    languages: string
    certifications: string
    tools: string
    kinds: Record<Waypoint['kind'], string>
    copy: string
    copied: string
    sectionsAria: string
    timelineAria: string
    scrollAria: string
    langAria: string
  }
}

const EMAIL = 'phungdanh200602@gmail.com'
const LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/danhphungthe' },
  { label: 'GitHub', href: 'https://github.com/phungdanh200206' },
]

const en: CV = {
  hero: {
    eyebrow: 'Van Lang University · Year 3',
    // EN: tên không dấu, tên gọi đứng trước họ
    nameLines: ['Danh', 'Phung The'],
    nameAccent: 0,
    title: 'Fintech Student',
    role: 'Data Analyst Intern · Fintech & Digital Finance',
    scrollCue: 'Scroll to explore',
  },
  profile: {
    name: 'Danh Phung The',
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
  },
  skillOrbits: [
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
  ],
  projects: [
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
  ],
  waypoints: [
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
  ],
  contact: {
    email: EMAIL,
    headline: 'Open a channel',
    note: 'Looking for a Data Analyst internship in fintech, digital banking or finance from early 2027.',
    links: LINKS,
  },
  ui: {
    nav: { top: 'Launch', about: 'About', skills: 'Skills', projects: 'Projects', experience: 'Journey', contact: 'Contact' },
    heads: {
      about: { kicker: 'Launch pad', title: 'About me' },
      skills: { kicker: 'Planetary system', title: 'Skills in orbit' },
      projects: { kicker: 'Mission files', title: 'Fintech projects' },
      experience: { kicker: 'Through the wormhole', title: 'Experience & journey' },
      contact: { kicker: 'Transmission · Contact', title: '' },
    },
    languages: 'Languages',
    certifications: 'Certifications',
    tools: 'Tools',
    kinds: { work: 'Markets', education: 'Education', project: 'Project', award: 'Award', next: 'Next' },
    copy: 'Copy email',
    copied: 'Copied ✓',
    sectionsAria: 'Sections',
    timelineAria: 'Journey timeline',
    scrollAria: 'Page position',
    langAria: 'Language',
  },
}

const vi: CV = {
  hero: {
    eyebrow: 'Đại học Văn Lang · Năm 3',
    nameLines: ['Phùng Thế', 'Danh'],
    nameAccent: 1,
    title: 'Sinh viên Fintech',
    role: 'Thực tập sinh Data Analyst · Fintech & Tài chính số',
    scrollCue: 'Cuộn để khám phá',
  },
  profile: {
    name: 'Phùng Thế Danh',
    shortName: 'Danh',
    role: 'Thực tập sinh Data Analyst — Fintech & Tài chính số',
    availability: 'Có thể bắt đầu từ đầu năm 2027',
    location: 'TP. Hồ Chí Minh',
    about: [
      'Sinh viên năm 3 ngành Công nghệ Tài chính tại Đại học Văn Lang, thành thạo Python, SQL và Power BI.',
      'Tôi đã xây dựng công cụ phân tích dòng tiền bằng Python, làm trưởng nhóm dự án bảo vệ dữ liệu cá nhân trong chấm điểm tín dụng bằng AI (ISO/IEC 27001:2022), và có hơn 4 năm tự nghiên cứu thị trường Forex và hợp đồng tương lai chỉ số Mỹ.',
      'Hiện tôi đang tìm vị trí thực tập Data Analyst tại công ty fintech, ngân hàng số hoặc tổ chức tài chính.',
    ],
    stats: [
      { value: 3.2, decimals: 1, suffix: ' / 4.0', label: 'GPA' },
      { value: 2, decimals: 0, suffix: '×', label: 'Học bổng khuyến khích' },
      { value: 4, decimals: 0, suffix: '+ năm', label: 'Phân tích thị trường' },
      { value: 5, decimals: 0, suffix: '+', label: 'Vòng đánh giá prop firm đã vượt qua' },
    ],
    languages: ['Tiếng Việt (bản ngữ)', 'Tiếng Anh (Aptis B2)'],
    certifications: ['Microsoft Office Specialist (Word, Excel, PowerPoint)', 'Google AI Essentials'],
  },
  skillOrbits: [
    { ...en.skillOrbits[0], label: 'Dữ liệu & Công cụ' },
    {
      ...en.skillOrbits[1],
      label: 'Fintech & Tài chính',
      skills: ['Ngân hàng số & eKYC', 'Chấm điểm tín dụng AI', 'Blockchain & crypto', 'Phân tích kỹ thuật', 'Thị trường tài chính'],
    },
    {
      ...en.skillOrbits[2],
      label: 'Bảo mật & AI',
      skills: ['ISO/IEC 27001:2022', 'An toàn thông tin', 'Hiểu biết về AI'],
    },
  ],
  projects: [
    {
      ...en.projects[0],
      title: 'Bảo vệ dữ liệu cá nhân khách hàng trong chấm điểm tín dụng AI',
      context: 'Bảo mật Hệ thống Thông tin (VLU)',
      role: 'Nhóm 3 người — Trưởng nhóm',
      bullets: [
        'Thiết kế khung kiểm soát bảo vệ dữ liệu cá nhân khách hàng trong chấm điểm tín dụng AI cho vay trực tuyến, ánh xạ tới bốn biện pháp kiểm soát Phụ lục A của ISO/IEC 27001:2022 (A.5.7, A.6.3, A.8.10, A.8.11).',
        'Đánh giá mức tuân thủ Luật Bảo vệ dữ liệu cá nhân 2025 và Nghị định 356/2025/NĐ-CP, dựa trên 3 sự cố thực tế.',
        'Đề xuất học máy bảo toàn quyền riêng tư (ẩn danh hoá bằng HMAC-SHA-256, differential privacy, machine unlearning) và lộ trình PDCA 12 tháng kèm KPI.',
      ],
      stack: ['ISO/IEC 27001', 'Luật BVDLCN 2025', 'ML bảo toàn quyền riêng tư', 'PDCA'],
      metric: { value: '4', label: 'Biện pháp Phụ lục A' },
    },
    {
      ...en.projects[1],
      context: 'Ứng dụng Python trong Tài chính (VLU)',
      role: 'Cá nhân',
      bullets: [
        'Làm sạch 592 giao dịch sao kê ngân hàng thật bằng Pandas để tự động hoá báo cáo dòng tiền ròng, tổng theo danh mục và cảnh báo khi tỉ lệ chi tiêu vượt 70%.',
        'Phân 394 giao dịch chi tiêu thành 3 nhóm hành vi bằng K-Means; dự báo theo trung vị giảm MAE khoảng 99K VND so với dự báo theo trung bình.',
        'Xây dựng công cụ mô phỏng lãi kép tương tác cho mục tiêu tiết kiệm.',
      ],
      metric: { value: '−99K', label: 'VND sai số dự báo (MAE)' },
    },
  ],
  waypoints: [
    {
      ...en.waypoints[0],
      title: 'Tự phân tích thị trường & giao dịch',
      summary: 'Bắt đầu phân tích hành động giá và cấu trúc thị trường bằng phân tích kỹ thuật và dữ liệu lịch sử.',
      highlights: ['Tự học, hơn 4 năm'],
    },
    {
      ...en.waypoints[1],
      title: 'Cử nhân Công nghệ Tài chính',
      org: 'Đại học Văn Lang · Dự kiến tốt nghiệp 2028',
      summary: 'Cơ sở dữ liệu (SQL), Phân tích dữ liệu tài chính, Python trong tài chính, Blockchain, Hệ thống thanh toán điện tử, Ngân hàng, Quản trị rủi ro.',
    },
    {
      ...en.waypoints[2],
      period: 'Năm 1 & Năm 2',
      title: 'Học bổng khuyến khích học tập',
      org: 'Đại học Văn Lang',
      summary: 'Nhận học bổng hai năm học liên tiếp.',
      highlights: ['Chứng chỉ MOS', 'Google AI Essentials'],
    },
    {
      ...en.waypoints[3],
      period: 'Cuối 2025',
      title: 'Vượt qua các vòng đánh giá prop firm',
      summary: 'Vượt qua hơn 5 vòng đánh giá với giới hạn sụt giảm vốn và quy tắc khối lượng lệnh nghiêm ngặt.',
      highlights: ['Kỷ luật rủi ro theo luật thật'],
    },
    {
      ...en.waypoints[4],
      summary: '592 giao dịch thật được biến thành báo cáo dòng tiền tự động.',
      highlights: ['Dự án cá nhân'],
    },
    {
      ...en.waypoints[5],
      title: 'Bảo vệ dữ liệu cá nhân trong chấm điểm tín dụng AI',
      summary: 'Dẫn dắt nhóm 3 người thiết kế khung kiểm soát quyền riêng tư cho cho vay trực tuyến.',
      highlights: ['Trưởng nhóm'],
    },
    {
      ...en.waypoints[6],
      period: 'Đầu 2027',
      title: 'Điểm đến tiếp theo: Thực tập sinh Data Analyst',
      org: 'Fintech · Ngân hàng số · Công ty tài chính',
      summary: 'Sẵn sàng mang Python, SQL và cảm quan thị trường vào một đội dữ liệu thực thụ.',
      highlights: ['Sẵn sàng nhận lời mời'],
    },
  ],
  contact: {
    email: EMAIL,
    headline: 'Mở kênh liên lạc',
    note: 'Đang tìm vị trí thực tập Data Analyst trong lĩnh vực fintech, ngân hàng số hoặc tài chính từ đầu năm 2027.',
    links: LINKS,
  },
  ui: {
    nav: { top: 'Khởi hành', about: 'Giới thiệu', skills: 'Kỹ năng', projects: 'Dự án', experience: 'Hành trình', contact: 'Liên hệ' },
    heads: {
      about: { kicker: 'Bệ phóng', title: 'Về tôi' },
      skills: { kicker: 'Hệ hành tinh', title: 'Kỹ năng trên quỹ đạo' },
      projects: { kicker: 'Hồ sơ nhiệm vụ', title: 'Dự án Fintech' },
      experience: { kicker: 'Xuyên qua hố giun', title: 'Kinh nghiệm & hành trình' },
      contact: { kicker: 'Truyền tín hiệu · Liên hệ', title: '' },
    },
    languages: 'Ngôn ngữ',
    certifications: 'Chứng chỉ',
    tools: 'Công cụ',
    kinds: { work: 'Thị trường', education: 'Học vấn', project: 'Dự án', award: 'Giải thưởng', next: 'Tiếp theo' },
    copy: 'Sao chép email',
    copied: 'Đã sao chép ✓',
    sectionsAria: 'Các phần',
    timelineAria: 'Dòng thời gian hành trình',
    scrollAria: 'Vị trí trên trang',
    langAria: 'Ngôn ngữ',
  },
}

export const cv: Record<Lang, CV> = { en, vi }
