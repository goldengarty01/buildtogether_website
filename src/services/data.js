// Service pages content.
// PILLARS: the client's revamp brief (Section 3, word for word): headline, body, checklist, link text.
// The other three are the earlier brief's services, kept on the /services page only ("move them to
// a secondary Services page"); AI, Automation and Data were folded into the pillars.
//
// Images: each service is shown with its code-drawn illustration (ServiceVisual `visual`). A photo
// saved as public/images/services/<slug>.jpg (or overview.jpg) replaces it automatically.
import { SERVICES_HEADER } from '../content/site.js'

export const SERVICES_INTRO = {
  title: SERVICES_HEADER.title,
  lead: SERVICES_HEADER.lead,
}

const PILLARS = [
  {
    slug: 'erpnext',
    pillar: true,
    visual: 'automation',
    eyebrow: 'ERPNext & Workflow Automation',
    title: 'ERPNext Implementation & Custom Frappe Apps',
    short: 'ERPNext & Automation',
    summary:
      'Outgrowing Tally or struggling with manual follow-ups? We design, implement, and customize ERPNext for manufacturing, warehouse, and distribution workflows—connecting your floor operations directly to accounting as a single source of truth.',
    deliverables: [
      'End-to-end ERPNext implementation and migration from Tally',
      'Custom Frappe apps, mobile-ready warehouse workflows, and OCR scanning',
      'Automated order-to-invoice, stock tracking, and reorder management',
    ],
    link: 'Explore ERPNext Services',
    photoAlt: 'Order to invoice workflow',
  },
  {
    slug: 'mis-dashboards',
    pillar: true,
    visual: 'data',
    eyebrow: 'Automated MIS & Live Dashboards',
    title: 'Reconciliation-Certified Management Dashboards',
    short: 'Automated MIS & Dashboards',
    summary:
      'Stop waiting until the 15th of the month for Excel reports. We connect directly to ERPNext, Tally, or your existing ERP via read-only extracts to deliver live visibility into working capital, stock aging, production, and dispatch.',
    deliverables: [
      'Every financial metric reconciled against your trial balance',
      'KPI definitions locked with your finance team before we build',
      'First working dashboards live within 14 days',
    ],
    link: 'Explore MIS Dashboards',
    photoAlt: 'Revenue insights dashboard',
  },
  {
    slug: 'practical-ai',
    pillar: true,
    visual: 'ai',
    eyebrow: 'Practical AI for Operations',
    title: 'AI Tools That Actually Save Hours',
    short: 'Practical AI',
    summary:
      'Skip the hype. We build secure, cost-aware AI tools tailored to your internal ERP and business data—so non-technical teams can query databases in plain English, automate document processing, and accelerate compliance workflows.',
    deliverables: [
      'Natural-language querying over your internal company databases',
      'Automated OCR scanning for warehouse, inventory, and billing documents',
      'Private, compliance-ready AI deployments for enterprise teams',
    ],
    link: 'Explore Practical AI',
    photoAlt: 'Smart assistant answering a question',
  },
]

const MORE = [
  {
    slug: 'tech-roadmap',
    visual: 'roadmap',
    title: 'Idea Conceptualization & Tech Roadmap',
    short: 'Idea & Tech Roadmap',
    summary: 'Turn your idea into a clear plan, the right tools and a build order.',
    body: 'Shape your idea into a clear product vision. You get a defined version 1, a prioritised feature list, recommended tools explained in plain language, and a phased roadmap with effort and budget ranges.',
    deliverables: [
      'A defined version 1',
      'A prioritised feature list',
      'Recommended tools, explained in plain language',
      'A phased roadmap with effort and budget ranges',
    ],
    photoAlt: 'A team planning a product on a whiteboard',
  },
  {
    slug: 'product-development',
    visual: 'product',
    title: 'End-to-End Product Development',
    short: 'Product Development',
    summary: 'From first sketch to launch-ready product.',
    body: 'From first sketch to launch-ready product. We handle design, full-stack development, testing and deployment, with regular demos and complete documentation at handover.',
    deliverables: ['Design', 'Full-stack development', 'Testing', 'Deployment', 'Regular demos', 'Complete documentation at handover'],
    photoAlt: 'Developers building software together',
  },
  {
    slug: 'tech-mentorship',
    visual: 'mentorship',
    title: 'Tech Mentorship',
    short: 'Tech Mentorship',
    summary: 'An experienced technical partner as your business grows.',
    body: 'Your dedicated tech partner for ongoing guidance. We help with product, vendor and tooling decisions, review quotes and architecture, and advise as your business evolves.',
    deliverables: [
      'Product, vendor and tooling decisions',
      'Review of quotes and architecture',
      'Advice as your business evolves',
    ],
    photoAlt: 'A mentor advising a founder in a meeting',
  },
]

export const SERVICES = [...PILLARS, ...MORE]
export const PILLAR_SERVICES = PILLARS
export const MORE_SERVICES = MORE

// old addresses of the services folded into the pillars
const MOVED = { automation: 'erpnext', 'data-insights': 'mis-dashboards', 'ai-enablement': 'practical-ai' }

export const serviceBySlug = (slug) => SERVICES.find((s) => s.slug === (MOVED[slug] || slug))
export const photoOf = (slug) => `/images/services/${slug}.jpg`
