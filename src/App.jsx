import Navbar from './components/Navbar/Navbar.jsx'
import About from './components/About/About.jsx'
import Hero from './components/Hero/Hero.jsx'
import Services from './components/Services/Services.jsx'
import WhoWeWorkWith from './components/WhoWeWorkWith/WhoWeWorkWith.jsx'
import Careers from './components/Careers/Careers.jsx'
import ClientsMarquee from './components/ClientsMarquee/ClientsMarquee.jsx'
import Contact from './components/Contact/Contact.jsx'
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx'
import Footer from './components/Footer/Footer.jsx'
import { ServiceDetail, ServicesOverview } from './components/ServicePages/ServicePages.jsx'
import { FinalCta, Founders, HowWeWork, SelectedWork } from './components/HomeSections/HomeSections.jsx'
import { BlogList, BlogPost } from './components/BlogPages/BlogPages.jsx'
import usePageTheme from './hooks/usePageTheme.js'
import Ambient from './components/Ambient/Ambient.jsx'
import { WhatsAppIcon } from './components/Icons/Icons.jsx'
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
