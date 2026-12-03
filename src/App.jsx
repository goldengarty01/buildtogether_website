import Navbar from './components/Navbar.jsx'
import About from './components/About.jsx'
import Hero from './components/Hero.jsx'
import Services from './components/Services.jsx'
import WhoWeWorkWith from './components/WhoWeWorkWith.jsx'
import Blog from './components/Blog.jsx'
import Careers from './components/Careers.jsx'
import Contact from './components/Contact.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import usePageTheme from './hooks/usePageTheme.js'
import Ambient from './components/Ambient.jsx'
import { WhatsAppIcon } from './components/Icons.jsx'
import { usePath } from './router.js'
import './App.css'
// last, so the colour themes override the component styles above
import './theme.css'

function Home() {
  return (
    <>
      <Hero />
      <Services />
      <WhoWeWorkWith />
      <Blog />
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
        ) : path.startsWith('/careers') ? (
          <Careers path={path} />
        ) : (
          <Home />
        )}
      </main>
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
