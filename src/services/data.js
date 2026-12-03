// Service pages content. All wording comes from the website content brief (HOME "What We Do",
// "How It Works", "Why Build Together" and the SERVICES section). "What you get" lists the
// deliverables the brief names for each service, one per line. Nothing here is invented.
//
// Images: each service is shown with its code-drawn illustration (ServiceVisual `visual`). A photo
// saved as public/images/services/<slug>.jpg (or overview.jpg) replaces it automatically.

export const SERVICES_INTRO = {
  title: 'Everything between “I have an idea” and “it’s live.”',
  lead: 'Choose one service or work with us across the whole journey. Not sure what you need? The free Clarity Session will tell you.',
  closing: 'Not sure where to begin? Book a free session and we’ll point you to the right starting point.',
}

export const SERVICES = [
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
    slug: 'ai-enablement',
    visual: 'ai',
    title: 'AI Enablement & Smart Features',
    short: 'AI Enablement',
    summary: 'Chatbots, recommendations and smart workflows, where they genuinely pay off.',
    body: 'We identify where AI genuinely helps, and where it doesn’t. Then we build it: chatbots, recommendation engines, document processing or smart automation, designed to scale from day one.',
    deliverables: [
      'Where AI genuinely helps, and where it doesn’t',
      'Chatbots',
      'Recommendation engines',
      'Document processing',
      'Smart automation',
      'Designed to scale from day one',
    ],
    photoAlt: 'A person working with an AI tool on a laptop',
  },
  {
    slug: 'automation',
    visual: 'automation',
    title: 'Automation & Systems Setup',
    short: 'Automation & Systems',
    summary: 'Connect your tools and remove repetitive manual work.',
    body: 'We map where your team loses time, connect your tools, and automate repetitive tasks, so you can focus on strategy and growth.',
    deliverables: ['A map of where your team loses time', 'Your tools connected', 'Repetitive tasks automated'],
    photoAlt: 'A business team reviewing a workflow',
  },
  {
    slug: 'data-insights',
    visual: 'data',
    title: 'Database Management & Data-Driven Insights',
    short: 'Data & Insights',
    summary: 'Clean, organised data and dashboards that help you decide faster.',
    body: 'Your data cleaned, structured and stored properly, with dashboards built around the decisions you actually make.',
    deliverables: ['Your data cleaned, structured and stored properly', 'Dashboards built around the decisions you actually make'],
    photoAlt: 'A business dashboard with charts on a screen',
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

export const HOW_IT_WORKS = [
  { title: 'Free Clarity Session', text: 'Tell us what you’re building or fixing. We’ll tell you honestly what to do first.' },
  { title: 'Plan', text: 'We define scope, choose tools and agree a roadmap and budget before any build begins.' },
  { title: 'Build', text: 'Short cycles with regular demos, so you see progress along the way.' },
  { title: 'Launch & Grow', text: 'We take you live and stay on as your technical partner.' },
]

export const WHY_US = [
  { title: 'You work with the people doing the work.', text: 'Our founders design and build. No layers in between.' },
  { title: 'Business first, technology second.', text: 'We understand the problem before suggesting a solution.' },
  { title: 'Plain language.', text: 'You’ll understand every decision you’re asked to make.' },
  { title: 'Right-sized.', text: 'We start with the smallest version that proves the idea, then grow it.' },
]

export const serviceBySlug = (slug) => SERVICES.find((s) => s.slug === slug)
export const photoOf = (slug) => `/images/services/${slug}.jpg`
