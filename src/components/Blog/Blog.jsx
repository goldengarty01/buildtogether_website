import { ArrowRight } from '../Icons/Icons.jsx'
import CarouselArrows from '../CarouselArrows/CarouselArrows.jsx'
import useCarousel from '../../hooks/useCarousel.js'
import { BLOG_INTRO, POSTS as posts } from '../../blog/posts.js'
import './Blog.css'

export default function Blog() {
  const { trackRef, atStart, atEnd, scrollByCard } = useCarousel({ cardSelector: '.blog__card', gap: 48 })

  return (
    <section className="blog" id="blog" data-theme-section="dark">
      <div className="container blog__header">
        <div>
          <p className="blog__kicker">Blog</p>
          <h2 className="blog__title">{BLOG_INTRO.title}</h2>
          <p className="blog__lead">{BLOG_INTRO.lead}</p>
        </div>
        <div className="blog__actions">
          <a href="/blogs" className="btn btn-primary">
            Go to Blog <ArrowRight />
          </a>
          <CarouselArrows
            atStart={atStart}
            atEnd={atEnd}
            onPrev={() => scrollByCard(-1)}
            onNext={() => scrollByCard(1)}
          />
        </div>
      </div>

      <ul className="carousel-track blog__track" ref={trackRef}>
        {posts.map((post) => (
          <li className="blog__card glass" key={post.slug}>
            <a href={`/blogs/${post.slug}`} className="blog__image" tabIndex={-1} aria-hidden="true" draggable="false">
              <img src={post.image} alt="" loading="lazy" decoding="async" draggable="false" />
            </a>
            <div className="blog__body">
              <p className="blog__category">{post.category}</p>
              <h3>
                <a href={`/blogs/${post.slug}`} draggable="false">{post.title}</a>
              </h3>
              <p className="blog__excerpt">{post.excerpt}</p>
              <a href={`/blogs/${post.slug}`} className="blog__read" draggable="false">
                Read Now <ArrowRight size={16} />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
