// /blogs (all posts) and /blogs/<slug> (one article). Content: src/blog/posts.js.
import { BLOG_INTRO, POSTS, postBySlug, readingTime } from '../blog/posts.js'
import { SERVICES_INTRO } from '../services/data.js'
import { ArrowRight } from './Icons.jsx'
import { Cta } from './ServicePages.jsx'
import useTitle from '../hooks/useTitle.js'
import './ServicePages.css'
import './BlogPages.css'

function PostCard({ post }) {
  return (
    <li className="sv-card bp-card">
      <a href={`/blogs/${post.slug}`} className="bp-card__image" tabIndex={-1} aria-hidden="true">
        <img src={post.image} alt="" loading="lazy" decoding="async" />
      </a>
      <div className="sv-card__body">
        <p className="bp-category">{post.category}</p>
        <h3>
          <a href={`/blogs/${post.slug}`}>{post.title}</a>
        </h3>
        <p>{post.excerpt}</p>
        <a href={`/blogs/${post.slug}`} className="sv-link">
          Read now <ArrowRight size={16} />
          <span className="visually-hidden">: {post.title}</span>
        </a>
      </div>
    </li>
  )
}

/* ---------- /blogs ---------- */

export function BlogList() {
  useTitle('Blog | Build Together')
  return (
    <div className="sv" data-theme-section="dark">
      <section className="sv-hero bp-hero">
        <div className="container">
          <p className="sv-kicker">Blog</p>
          <h1 className="sv-h1">{BLOG_INTRO.title}</h1>
          <p className="sv-lead">{BLOG_INTRO.lead}</p>
        </div>
      </section>

      <section className="sv-section" aria-label="All posts">
        <div className="container">
          <ul className="sv-cards">
            {POSTS.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </ul>
        </div>
      </section>

      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}

/* ---------- /blogs/<slug> ---------- */

function Block({ block }) {
  if (block.h2) return <h2>{block.h2}</h2>
  if (block.ul)
    return (
      <ul>
        {block.ul.map((li) => (
          <li key={li}>{li}</li>
        ))}
      </ul>
    )
  return <p>{block.p}</p>
}

export function BlogPost({ slug }) {
  const post = postBySlug(slug)
  useTitle(post ? `${post.title} | Build Together` : 'Blog | Build Together')

  if (!post) {
    return (
      <div className="sv" data-theme-section="dark">
        <section className="sv-hero">
          <div className="container">
            <h1 className="sv-h1">This post doesn’t exist</h1>
            <a href="/blogs" className="btn btn-primary">
              All posts <ArrowRight />
            </a>
          </div>
        </section>
      </div>
    )
  }

  const others = POSTS.filter((p) => p.slug !== post.slug)
  return (
    <div className="sv" data-theme-section="dark">
      <article>
        <header className="sv-hero bp-hero">
          <div className="container bp-narrow">
            <nav className="sv-crumbs" aria-label="Breadcrumb">
              <a href="/blogs">Blog</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{post.category}</span>
            </nav>
            <h1 className="sv-h1 bp-title">{post.title}</h1>
            <p className="sv-lead">{post.excerpt}</p>
            <p className="bp-meta">
              Build Together <span aria-hidden="true">·</span> {readingTime(post)} min read
            </p>
          </div>
          <div className="container bp-wide">
            <figure className="bp-cover">
              <img src={post.image} alt="" />
            </figure>
          </div>
        </header>

        <div className="container bp-narrow bp-prose">
          {post.body.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>
      </article>

      <section className="sv-section" aria-labelledby="more-posts">
        <div className="container">
          <h2 id="more-posts" className="sv-h2">
            More from the blog
          </h2>
          <ul className="sv-cards bp-more">
            {others.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </ul>
        </div>
      </section>

      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}
