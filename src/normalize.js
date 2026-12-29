import crypto from 'node:crypto';

export const CATEGORIES = {
  tech: 'Tech & IT', engineering: 'Engineering & Construction', health: 'Healthcare',
  finance: 'Finance & Accounting', education: 'Education', ngo: 'NGO & Development',
  hospitality: 'Hospitality & Tourism', creative: 'Creative & Media', sales: 'Sales & Marketing',
  logistics: 'Logistics & Drivers', admin: 'Admin & Support', agri: 'Agriculture',
  legal: 'Legal', business: 'Business & Management', energy: 'Energy & Environment',
  manufacturing: 'Manufacturing & Production', security: 'Security & Safety',
  collections: 'Debt Collection & Credit Recovery', auctioneering: 'Auctioneering & Asset Disposal',
  domestic: 'Domestic & Household Work', cleaning: 'Cleaning & Facilities', trades: 'Skilled Trades & Artisan Work', customerCare: 'Customer Service & Call Centres',
  science: 'Science & Research', public: 'Government & Public Service', other: 'Other',
};

export const KINDS = {
  regular: 'Office & regular', casual: 'Casual & small jobs',
  online: 'Online & remote', internship: 'Internships & attachments',
};

const RULES = [
  ['tech', /(software|developer|devops|front-?end|back-?end|full.?stack|data (scientist|analyst|engineer)|machine learning|programmer|it support|sysadmin|cyber|qa engineer|web developer|mobile developer|cloud|\bai\b)/i],
  ['collections', /(debt collect|debt recover|receivables|credit control|repossession|collection agent|field collector|skip trac|arrears management)/i],
  ['cleaning', /(cleaner|cleaning|janitor|housekeeping attendant|sanitation worker|waste collector|laundry attendant)/i],
  ['domestic', /(domestic worker|house help|household worker|nanny|babysitter|gardener|home carer|housekeeper)/i],
  ['customerCare', /(customer service|customer care|call centre|call center|contact centre|contact center|help desk agent|customer support)/i],
  ['trades', /(mason|carpenter|welder|painter|tiler|roofer|plasterer|artisan|fundi|mechanic|motor vehicle technician)/i],
  ['auctioneering', /(auctioneer|auctioneering|asset disposal|process server|auction clerk|valuation officer)/i],
  ['energy', /(renewable energy|solar|wind energy|oil and gas|petroleum|power plant|energy (officer|manager|engineer)|environmental (officer|scientist)|climate change)/i],
  ['engineering', /(civil|mechanical|electrical|construction|surveyor|architect|plumber|electrician|technician|site engineer|welder|mason|carpenter|engineer)/i],
  ['health', /(nurse|doctor|clinical|pharmac|medical|health|dental|laboratory|midwife|caregiver|physio)/i],
  ['finance', /(accountant|accounting|accounts payable|accounts receivable|finance|audit|bookkeep|banking|\btax\b|payroll|treasury|loan officer|credit officer|microfinance|insurance|actuary|investment|financial)/i],
  ['education', /(teacher|tutor|lecturer|school|education|trainer|instructor)/i],
  ['ngo', /(\bngo\b|humanitarian|programme officer|program officer|monitoring and evaluation|\bm&e\b|community development|unicef|undp|refugee)/i],
  ['hospitality', /(chef|\bcook\b|waiter|waitress|hotel|barista|bartender|housekeep|hospitality|tour guide|restaurant)/i],
  ['creative', /(designer|graphic|video|editor|writer|copywriter|content|photograph|animator|social media|illustrat)/i],
  ['business', /(business (analyst|manager|administrator|operations|support|development)|business administration|operations manager|operations officer|entrepreneur|management consultant|project manager|human resource|\bhr\b|procurement|supply chain manager|chief executive|managing director|office manager|strategy|commercial manager)/i],
  ['manufacturing', /(manufactur|factory|production (operator|assistant|manager|supervisor)|assembly line|machine operator|packaging|quality control|quality assurance|plant operator)/i],
  ['security', /(security guard|security officer|loss prevention|safety officer|occupational health and safety|fire marshal|surveillance)/i],
  ['science', /(research assistant|researcher|laboratory|lab technician|scientist|field research|research officer|data collection)/i],
  ['public', /(public service|civil service|government officer|county officer|public administration|public policy|regulatory officer|commission secretary)/i],
  ['sales', /(sales|marketing|business development|account manager|brand|\bseo\b|retail|cashier|merchandis)/i],
  ['logistics', /(driver|logistic|warehouse|supply chain|delivery|rider|courier|dispatch|fleet)/i],
  ['agri', /(agri|agronom|farm|crop|livestock|horticult|agricultur)/i],
  ['legal', /(lawyer|legal|paralegal|advocate|compliance|attorney)/i],
  ['admin', /(assistant|secretary|receptionist|administrator|clerk|customer (service|support)|office)/i],
];

export function categorize(text = '') {
  for (const [key, re] of RULES) if (re.test(text)) return key;
  return 'other';
}

export function stripHtml(s = '') {
  return String(s)
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}

export function snippet(s, n = 420) {
  const t = stripHtml(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
}

export function detectKind({ title = '', type = '', remote = false } = {}) {
  if (remote) return 'online';
  const t = `${title} ${type}`.toLowerCase();
  if (/intern\b|internship|attachment|trainee|graduate programme/.test(t)) return 'internship';
  if (/casual|\bgig\b|temporary|\btemp\b|part.?time|day labou?r|one.?off/.test(t)) return 'casual';
  return 'regular';
}

export const makeId = (source, key) =>
  `${source}-${crypto.createHash('sha1').update(String(key)).digest('hex').slice(0, 12)}`;

export function safeUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : '';
  } catch { return ''; }
}

export function toIso(d) {
  const t = typeof d === 'number' ? (d < 1e12 ? d * 1000 : d) : Date.parse(d);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}
