export interface VideoScene {
  id: number;
  startSec: number;
  endSec: number;
  title: string;
  shortLabel: string;
  tagline: string;
  voiceover: string;
  brochurePanelIndex: number; // 0..7 mapping to 4x2 grid in attached brochure
  highlights: string[];
  accentColor: string;
  themeMode: 'studio-light' | 'royal-blue' | 'emerald-campus' | 'cyber-navy' | 'temple-gold' | 'compliance-slate' | 'impact-gold' | 'endcard-white';
}

export const CORPORATE_VIDEO_DURATION = 140; // 2:20 (140 seconds)

export const BRAND_LOGO_PATH = '/assets/aistudio/Gemini_Generated_Image_x2njonx2njonx2nj_68e7eaa8.png';
export const BROCHURE_IMAGE_PATH = '/assets/aistudio/Gemini_Generated_Image_2w22uh2w22uh2w22_208268cc.png';

export const CORPORATE_CONTACT_INFO = {
  company: 'SAMNVYA IMS PRIVATE LIMITED',
  phones: '+91-9782468523, +91-9509386565',
  email: 'samnvya.ims@gmail.com',
  web: 'www.online.samnvya.com & www.samnvya.com',
  address: '171/251, Pratap Nagar, Sanganer, Jaipur – 302033',
};

export const CORPORATE_VIDEO_SCENES: VideoScene[] = [
  {
    id: 1,
    startSec: 0,
    endSec: 15,
    title: 'Brand Reveal & Tagline',
    shortLabel: '01 · Brand Reveal',
    tagline: 'Innovate... Transform... Grow...',
    voiceover:
      'Welcome to SAMNVYA IMS Private Limited—the direct digital world. Delivering unified SaaS and information management infrastructure built on women-led excellence in digital transformation.',
    brochurePanelIndex: 0,
    highlights: [
      'The Direct Digital World',
      'Unified SaaS & Information Management',
      'Women-Led Excellence in Digital Transformation',
      'Education · Enterprise · Community · Partnership',
    ],
    accentColor: '#D4AF37',
    themeMode: 'studio-light',
  },
  {
    id: 2,
    startSec: 15,
    endSec: 30,
    title: 'Journey, Vision & Leadership',
    shortLabel: '02 · Journey & Vision',
    tagline: 'Active Since 2009 · Incorporated 2020',
    voiceover:
      'Founded in 2009 and incorporated in 2020, our journey of innovation and trust is driven by a clear mission: empowering institutions, businesses, and communities across India with smart, secure, and cost-effective technology.',
    brochurePanelIndex: 1,
    highlights: [
      'Vision: Global Leader in Digital Innovation',
      'Mission: Smart, Secure & Scalable Technology',
      'Values: Client-Centricity, Innovation & Integrity',
      'Integrated AI-Driven Digital Architecture',
    ],
    accentColor: '#0EA5E9',
    themeMode: 'royal-blue',
  },
  {
    id: 3,
    startSec: 30,
    endSec: 48,
    title: 'Education Technology Suite',
    shortLabel: '03 · Education Suite',
    tagline: 'Smarter Campus. Stronger Community.',
    voiceover:
      'Our Education Technology suite brings every academic and institutional need onto one smart platform—featuring Institutional ERP, Digital Library Management with over 10 modules, and dedicated Alumni Networks.',
    brochurePanelIndex: 2,
    highlights: [
      'Institutional ERP & Digital Organization Management (DOMS)',
      'Digital Library Management System (10+ Modules)',
      'Alumni Network & Concepts Academy Portal',
      'Admissions, Exams, Fees & NAAC Compliance',
    ],
    accentColor: '#F59E0B',
    themeMode: 'emerald-campus',
  },
  {
    id: 4,
    startSec: 48,
    endSec: 65,
    title: 'Enterprise & Smart Infrastructure',
    shortLabel: '04 · Enterprise Cloud',
    tagline: 'Secure. Scalable. Future-Ready.',
    voiceover:
      'For enterprises, we deliver secure, scalable, and future-ready infrastructure—from Visitor Master entry-exit management and web engineering to AI-powered cloud roadmaps.',
    brochurePanelIndex: 3,
    highlights: [
      'Visitor Master: Smart Entry-Exit & Security Analytics',
      'Web Engineering, Custom Portals & AMC Support',
      'AI-Powered Solutions & Cloud Infrastructure',
      'Green Campus & Paperless Digital Operations',
    ],
    accentColor: '#38BDF8',
    themeMode: 'cyber-navy',
  },
  {
    id: 5,
    startSec: 65,
    endSec: 82,
    title: 'Community, Culture & Live Broadcasting',
    shortLabel: '05 · Culture & Live',
    tagline: 'Preserve Heritage with Technology',
    voiceover:
      'We preserve heritage with technology—connecting hearts across the world through temple management, daily live darshan, devotee fundraising, and multi-camera live event broadcasting.',
    brochurePanelIndex: 4,
    highlights: [
      'Temple Websites, Live Daily Aarti & Darshan',
      'Online Devotee Donations & Trust Management',
      'Weddings, Festivals & Real-Time Streaming',
      'Third-Eye Security & Multi-Camera Broadcasting',
    ],
    accentColor: '#F97316',
    themeMode: 'temple-gold',
  },
  {
    id: 6,
    startSec: 82,
    endSec: 98,
    title: 'Tax, Compliance & Entrepreneurship',
    shortLabel: '06 · TRPS & Portals',
    tagline: 'Simplifying Compliance. Accelerating Growth.',
    voiceover:
      'Through TRPS, our complete tax and compliance hub, we simplify ITR, GST, accounting, and trademarks—alongside white-label portals for matrimonial, job, and stock trading ventures.',
    brochurePanelIndex: 5,
    highlights: [
      'TRPS Hub: ITR, GST, TAN/PAN, Accounting & Audit',
      'Trademark Registration, Company Law & Advisory',
      'White-Label Matrimonial & Employment Portals',
      'Stock Trading & Financial Entrepreneurship Suite',
    ],
    accentColor: '#0284C7',
    themeMode: 'compliance-slate',
  },
  {
    id: 7,
    startSec: 98,
    endSec: 120,
    title: 'Proven Impact & Results',
    shortLabel: '07 · Proven Impact',
    tagline: 'Trusted by 58+ Clients Across 16+ Sectors',
    voiceover:
      'Trusted by over 58+ clients across 16 sectors, SAMNVYA delivers up to 40 percent time saved, 30 percent cost reduction, 25 percent growth, 35 percent accuracy, and 50 percent higher engagement.',
    brochurePanelIndex: 6,
    highlights: [
      '40% Time Saved & 30% Cost Reduction',
      '+25% Operational Growth & 35% Accuracy Boost',
      '+50% Stakeholder Engagement Across 16+ Sectors',
      'Universities, Temples, Smart Cities & Enterprises',
    ],
    accentColor: '#EAB308',
    themeMode: 'impact-gold',
  },
  {
    id: 8,
    startSec: 120,
    endSec: 140,
    title: 'Metallic Logo Transformation & Contact End Card',
    shortLabel: '08 · Connect Today',
    tagline: 'Let’s Build a Smarter Tomorrow Together',
    voiceover:
      'Let’s build a smarter tomorrow together. Connect with SAMNVYA IMS Private Limited in Jaipur, or visit www.samnvya.com today.',
    brochurePanelIndex: 7,
    highlights: [
      'SAMNVYA IMS PRIVATE LIMITED',
      'Phone: +91-9782468523, +91-9509386565',
      'Email: samnvya.ims@gmail.com',
      '171/251, Pratap Nagar, Sanganer, Jaipur – 302033',
    ],
    accentColor: '#D4AF37',
    themeMode: 'endcard-white',
  },
];

export function getSceneAtTime(timeSec: number): VideoScene {
  const clamped = Math.max(0, Math.min(CORPORATE_VIDEO_DURATION - 0.01, timeSec));
  return (
    CORPORATE_VIDEO_SCENES.find((s) => clamped >= s.startSec && clamped < s.endSec) ||
    CORPORATE_VIDEO_SCENES[0]
  );
}
