// Blog posts. Title, category, excerpt and image are the site's existing posts; the article
// bodies are new, written to match them (practical, no statistics or quotes), for the content
// owners to review. Body blocks: { h2 }, { p }, { ul: [...] }.

export const BLOG_INTRO = {
  title: 'Tech Insights for Founders',
  lead: 'Guides, trends and honest takes on AI, automation and building products, written for people who’d rather build than decode jargon.',
}

export const POSTS = [
  {
    slug: 'ai-is-everywhere',
    category: 'AI for Business',
    title: 'AI Is Everywhere: How It’s Transforming Businesses Big and Small',
    excerpt:
      'In 2025, artificial intelligence isn’t just a buzzword reserved for tech giants – it’s a practical tool changing how business gets done at every level.',
    image: '/blog/ai-is-everywhere.jpg',
    body: [
      { p: 'A few years ago, “AI” meant research labs and big tech budgets. Today it sits inside the tools most businesses already use: email, spreadsheets, accounting software, online stores and customer support apps. The question for a growing business is no longer whether AI is relevant, but where it actually helps and where it is just noise.' },
      { h2: 'Where AI is already doing real work' },
      { p: 'The most useful applications are rarely dramatic. They take a task people do every day, do the repetitive part quickly, and leave the judgement to a person.' },
      { ul: [
        'Answering common customer questions at any hour, and handing harder ones to your team.',
        'Reading invoices, forms and documents, and pulling the details into your systems.',
        'Drafting emails, product descriptions and reports for a person to check and send.',
        'Suggesting products, follow-ups or next steps based on what a customer has already done.',
        'Spotting patterns in sales or stock that would take hours to find by hand.',
      ] },
      { h2: 'Small businesses have an advantage' },
      { p: 'Large companies often spend months deciding how to use AI. A smaller business can try one focused idea in a few weeks, see whether it saves time, and keep or drop it. You don’t need a data science team. You need a clear problem, reasonably organised data, and someone who can connect the right tool to it.' },
      { h2: 'Where AI is not the answer' },
      { p: 'AI is not a fix for an unclear process. If orders, stock or customer records are scattered across spreadsheets and inboxes, an AI tool will struggle too. Often the better first step is to organise the data and automate the simple, rule-based tasks. AI then has something reliable to work with.' },
      { p: 'It also needs a person in the loop for anything that affects money, customers or reputation. Treat its output as a fast first draft, not a final decision.' },
      { h2: 'How to start' },
      { ul: [
        'Pick one task that is repetitive, frequent and easy to check.',
        'Measure how long it takes today, so you can tell whether AI really helps.',
        'Start with a small trial on real work, not a demo.',
        'Keep what works, and drop what doesn’t.',
      ] },
      { p: 'AI is becoming part of everyday business software, much like the internet did. The businesses that benefit most are not the ones that adopt the most tools, but the ones that apply a few of them to the right problems.' },
    ],
  },
  {
    slug: 'ai-replacing-linkedin',
    category: 'Future of Work',
    title: 'Will AI Replace LinkedIn? How OpenAI Is Disrupting Hiring',
    excerpt:
      'A new AI platform emerges and suddenly recruiters everywhere are asking: Is this the end of LinkedIn as we know it? Let’s unpack the hype and see how we can harness it rather than fear it.',
    image: '/blog/ai-replacing-linkedin.jpg',
    body: [
      { p: 'When OpenAI announced plans for its own jobs platform, along with certifications for AI skills, headlines quickly asked whether LinkedIn was in trouble. It is a fair question. Hiring has looked much the same for years: post a job, collect CVs, screen by keywords, interview. AI promises to change parts of that, but probably not in the way the headlines suggest.' },
      { h2: 'What AI changes in hiring' },
      { p: 'The biggest shift is matching. Traditional job boards match on titles and keywords. AI can read a whole profile, portfolio or piece of work and compare it with what a role really needs. That can surface good candidates who would never have used the “right” words on their CV.' },
      { ul: [
        'Screening: summarising applications so recruiters spend time on people, not paperwork.',
        'Matching: connecting skills to roles, rather than job titles to job titles.',
        'Proof of skills: certifications and work samples that show what someone can actually do.',
        'Candidates: help with tailoring applications and preparing for interviews.',
      ] },
      { h2: 'Why LinkedIn isn’t going anywhere soon' },
      { p: 'LinkedIn’s strength isn’t its search box. It is the network: years of connections, recommendations, company pages and conversations. That is hard to copy, and LinkedIn is adding AI features of its own. The more likely future is not one platform replacing another, but AI becoming a standard part of every hiring tool.' },
      { h2: 'What it means for a growing business' },
      { p: 'For founders and small teams, this is good news. You don’t need a large HR department to hire well.' },
      { ul: [
        'Write job descriptions around the outcomes you need, not a list of buzzwords.',
        'Ask for real work samples or short practical tasks, which AI can help you review.',
        'Use AI to summarise and sort applications, but keep people in the final decision.',
        'Be careful with automated rejections: check that good candidates are not filtered out by mistake.',
      ] },
      { h2: 'Harness it, don’t fear it' },
      { p: 'AI will not replace the judgement involved in choosing the right person for a team. What it can do is remove the slow, repetitive parts of hiring, so that judgement gets more of your time. Whichever platforms win, that is the change worth preparing for.' },
    ],
  },
  {
    slug: 'ai-agents-in-business',
    category: 'AI Agents',
    title: 'AI Agents: Why the Hype and How to Use Them in Business',
    excerpt:
      'Not long ago, the idea of a computer program that could autonomously handle complex tasks sounded like science fiction. Now, these “AI agents” are one of the hottest topics in tech.',
    image: '/blog/ai-agents-in-business.jpg',
    body: [
      { p: 'A chatbot answers a question. An AI agent tries to get something done. Given a goal, it can plan steps, use tools such as your email, calendar or business systems, check the result and carry on. That shift, from answering to acting, is why agents are getting so much attention.' },
      { h2: 'What an agent actually is' },
      { p: 'Under the hood, an agent is a language model connected to tools and given a set of rules. It might look up an order, update a record, draft a reply and ask a person to approve it. The intelligence comes from the model; the usefulness comes from the tools and data it is allowed to use.' },
      { h2: 'Why the hype' },
      { p: 'Agents promise to take over the multi-step work that falls between systems: the copying, checking and chasing that fills so many working days. When they work well, they feel like a capable assistant rather than a piece of software.' },
      { p: 'They are not magic, though. Agents can misread instructions, make confident mistakes, or take an action you didn’t intend. The more freedom they have, the more carefully they need to be set up.' },
      { h2: 'Good first uses' },
      { ul: [
        'Customer support that looks up orders and drafts replies for a person to send.',
        'Sorting incoming emails, forms and documents, and filing them in the right place.',
        'Preparing routine reports from several systems.',
        'Chasing follow-ups: reminders, unpaid invoices or missing information.',
      ] },
      { h2: 'How to introduce agents safely' },
      { ul: [
        'Start with one narrow, well-defined task, not a general assistant.',
        'Give the agent only the access it needs, and nothing more.',
        'Keep a person in the loop for anything involving money, customers or deletions.',
        'Log what the agent does, so you can check and improve it.',
        'Make sure the underlying data and processes are organised first.',
      ] },
      { h2: 'The takeaway' },
      { p: 'AI agents are a real step forward, but the businesses getting value from them start small, set clear limits and build trust step by step. Treat an agent like a new team member: give it a clear job, check its work, and give it more responsibility as it earns it.' },
    ],
  },
]

export const postBySlug = (slug) => POSTS.find((p) => p.slug === slug)

/** About 220 words a minute. */
export function readingTime(post) {
  const words = post.body
    .map((b) => b.p || b.h2 || (b.ul || []).join(' '))
    .join(' ')
    .split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}
