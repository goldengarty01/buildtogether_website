import Navbar from './components/Navbar.jsx'
import About from './components/About.jsx'
import Hero from './components/Hero.jsx'
import Services from './components/Services.jsx'
import WhoWeWorkWith from './components/WhoWeWorkWith.jsx'
import Careers from './components/Careers.jsx'
import ClientsMarquee from './components/ClientsMarquee.jsx'
import Contact from './components/Contact.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import Footer from './components/Footer.jsx'
import { ServiceDetail, ServicesOverview } from './components/ServicePages.jsx'
import { FinalCta, Founders, HowWeWork, SelectedWork } from './components/HomeSections.jsx'
import { BlogList, BlogPost } from './components/BlogPages.jsx'
import usePageTheme from './hooks/usePageTheme.js'
import Ambient from './components/Ambient.jsx'
import { WhatsAppIcon } from './components/Icons.jsx'
import { matchBlogPost, matchServicePage, usePath } from './router.js'
import './App.css'
// last, so the colour themes override the component styles above
import './theme.css'

function Home() {
  return (
    <>
      <Hero />
      <Services />
      <ClientsMarquee />
      <SelectedWork />
      <HowWeWork />
      <WhoWeWorkWith />
      <Founders />
      {/* Blog hidden on the home page until new ERPNext/MIS posts are published (revamp brief) */}
      <FinalCta />
    </>
  )
}

function App() {
  const path = usePath()
  usePageTheme(path)

  return (
    <>
      <Ambient />
      <Navbar path={path} />
      <main>
        {path === '/about' ? (
          <About />
        ) : path === '/contact' ? (
          <Contact />
        ) : path === '/services' ? (
          <ServicesOverview />
        ) : matchServicePage(path) ? (
          <ServiceDetail slug={matchServicePage(path)} />
        ) : path === '/blogs' ? (
          <BlogList />
        ) : matchBlogPost(path) ? (
          <BlogPost slug={matchBlogPost(path)} />
        ) : path.startsWith('/careers') ? (
          <Careers path={path} />
        ) : (
          <Home />
        )}
      </main>
      <Footer />
      <ThemeToggle />
      <a
        className="chat-fab"
        href="https://wa.me/919830675002"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <WhatsAppIcon /> <span>Chat</span>
      </a>
    </>
  )
}

export default App
