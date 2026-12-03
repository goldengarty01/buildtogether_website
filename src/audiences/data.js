// Who We Work With: audiences and sectors.
// AUDIENCES and the headline are the website content brief's own words (WHO WE WORK WITH).
// SECTORS: the brief lists the names only; the summaries, challenges and "how we help" lines are
// new wording written for the sector pages. No figures, clients or promises; for the content
// owners (Mehek, Siddharth, Tanvi) to review.
// `visual` picks the code-drawn illustration (ServiceVisual); `icon` is an SVG path (24x24 grid).

export const WHO_INTRO = {
  title: 'Built for founders and owners, not enterprise committees.',
}

export const AUDIENCES = [
  {
    slug: 'startups',
    title: 'Startups & First Time Founders',
    short: 'Startups',
    summary: 'A scalable tech foundation without the cost of a full-time team.',
    services: ['tech-roadmap', 'product-development', 'tech-mentorship'],
    visual: 'product',
    icon: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09ZM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2ZM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5',
  },
  {
    slug: 'family-businesses',
    title: 'Family Businesses',
    short: 'Family Businesses',
    summary:
      'Modernise operations, grow your online reach and build a business that runs on systems, not one person’s memory.',
    services: ['automation', 'product-development', 'data-insights'],
    visual: 'automation',
    icon: 'M3 10.5 12 3l9 7.5M5 9v11h14V9M9.5 20v-6h5v6',
  },
  {
    slug: 'growing-smes',
    title: 'Growing SMEs',
    short: 'Growing SMEs',
    summary: 'Replace spreadsheets and manual processes with connected systems, reporting and automation.',
    services: ['automation', 'data-insights', 'ai-enablement'],
    visual: 'data',
    icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1',
  },
]

export const SECTORS = [
  {
    slug: 'manufacturing',
    title: 'Manufacturing',
    summary: 'Production, stock and orders tracked in one connected system instead of separate spreadsheets.',
    challenges: [
      'Stock, orders and production tracked in separate spreadsheets',
      'Costs and delays that only show up after the fact',
      'Paperwork and approvals that slow down the shop floor',
    ],
    help: [
      { service: 'automation', text: 'Connect production, stock and orders, and stop re-entering the same data.' },
      { service: 'data-insights', text: 'Dashboards for output, stock levels and delays, updated as work happens.' },
      { service: 'product-development', text: 'Simple tools for the shop floor, the office and your customers.' },
    ],
    visual: 'automation',
    icon: 'M2 20h20M4 20V10l5 3v-3l5 3v-3l5 3V4h2v16',
  },
  {
    slug: 'non-profit',
    title: 'Non-profit',
    summary: 'Less time on admin and reporting, more time on the work that matters.',
    challenges: [
      'Donor, volunteer and beneficiary records spread across different tools',
      'Reports for funders that take days to put together by hand',
      'A small budget that has to go a long way',
    ],
    help: [
      { service: 'data-insights', text: 'One clean record of donors, programmes and outcomes, with the reports funders ask for.' },
      { service: 'automation', text: 'Receipts, reminders and follow-ups that send themselves.' },
      { service: 'tech-mentorship', text: 'Honest advice on tools that fit your budget, before you spend it.' },
    ],
    visual: 'data',
    icon: 'M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z',
  },
  {
    slug: 'finance',
    title: 'Finance',
    summary: 'Accurate numbers, secure systems and less manual reconciliation.',
    challenges: [
      'Figures re-entered between banking, accounting and client tools',
      'Monthly reports built by hand, line by line',
      'Sensitive data that needs careful access control',
    ],
    help: [
      { service: 'automation', text: 'Move data between your systems automatically, with fewer chances for errors.' },
      { service: 'data-insights', text: 'Reports and dashboards that are ready when you need them.' },
      { service: 'product-development', text: 'Secure client portals and internal tools, built around your process.' },
    ],
    visual: 'data',
    icon: 'M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M2 10l10-7 10 7Z',
  },
  {
    slug: 'marketing',
    title: 'Marketing',
    summary: 'Campaign data in one place and less repetitive work for your team.',
    challenges: [
      'Leads and results scattered across platforms',
      'Hours spent on routine reports and updates',
      'No clear view of which campaigns actually work',
    ],
    help: [
      { service: 'data-insights', text: 'One dashboard for leads and campaign results across your channels.' },
      { service: 'automation', text: 'Lead routing, follow-ups and routine reports, handled automatically.' },
      { service: 'ai-enablement', text: 'AI for drafting and sorting, where it genuinely saves time.' },
    ],
    visual: 'ai',
    icon: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  },
  {
    slug: 'healthcare',
    title: 'Healthcare',
    summary: 'Smoother appointments, records and follow-ups, so your staff can focus on care.',
    challenges: [
      'Appointments and records kept on paper or in separate tools',
      'Reminders and follow-ups done by hand',
      'Sensitive information that has to be handled carefully',
    ],
    help: [
      { service: 'product-development', text: 'Booking and patient tools that are simple for staff and patients.' },
      { service: 'automation', text: 'Appointment reminders and follow-ups that go out on time, every time.' },
      { service: 'data-insights', text: 'Well-structured records and the reports your team needs.' },
    ],
    visual: 'automation',
    icon: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7ZM3.2 12h4.3l1.5-3 3 6 1.5-3h7.3',
  },
  {
    slug: 'hospitality-food',
    title: 'Hospitality & Food',
    summary: 'Bookings, orders and stock working together, from front of house to the kitchen.',
    challenges: [
      'Bookings and orders coming in by phone, message and different apps',
      'Stock and wastage tracked by hand',
      'Little insight into busy hours and best sellers',
    ],
    help: [
      { service: 'product-development', text: 'Booking and ordering that works the way your guests do.' },
      { service: 'automation', text: 'Orders, stock and kitchen updates connected, without double entry.' },
      { service: 'data-insights', text: 'See your busiest hours, best sellers and stock at a glance.' },
    ],
    visual: 'automation',
    icon: 'M3 2v7c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2V2M6 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7',
  },
  {
    slug: 'e-commerce',
    title: 'E-commerce',
    summary: 'A store that grows with you, connected to stock, orders and customers.',
    challenges: [
      'Orders, stock and shipping that don’t stay in sync',
      'The same updates made by hand on every marketplace',
      'Customer questions taking up the team’s day',
    ],
    help: [
      { service: 'product-development', text: 'A fast store and the customer apps around it.' },
      { service: 'automation', text: 'Orders, stock and shipping kept in sync across your channels.' },
      { service: 'ai-enablement', text: 'Chatbots and product recommendations, where they genuinely help.' },
    ],
    visual: 'product',
    icon: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0',
  },
  {
    slug: 'education',
    title: 'Education',
    summary: 'Admissions, classes and communication in systems that save your staff time.',
    challenges: [
      'Admissions, fees and attendance kept on paper or in spreadsheets',
      'Messages to students and parents scattered across channels',
      'Moving courses and materials online',
    ],
    help: [
      { service: 'product-development', text: 'Portals and learning platforms for students, parents and staff.' },
      { service: 'automation', text: 'Fee reminders, attendance and routine messages, handled automatically.' },
      { service: 'data-insights', text: 'Clear reports on admissions, attendance and progress.' },
    ],
    visual: 'mentorship',
    icon: 'M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6',
  },
  {
    slug: 'fashion',
    title: 'Fashion',
    summary: 'Collections, stock and orders connected across your shop and online.',
    challenges: [
      'Sizes, variants and stock that are hard to track across channels',
      'Collection launches that mean a lot of manual updates',
      'Little view of what sells, in which size and where',
    ],
    help: [
      { service: 'product-development', text: 'An online store and catalogue that show your collections well.' },
      { service: 'automation', text: 'Stock and orders kept in sync between your shop and online.' },
      { service: 'data-insights', text: 'Sales by product, size and channel, so you know what to make next.' },
    ],
    visual: 'product',
    icon: 'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z',
  },
]

export const whoBySlug = (slug) =>
  AUDIENCES.find((a) => a.slug === slug) || SECTORS.find((s) => s.slug === slug)
export const isAudience = (item) => AUDIENCES.includes(item)
