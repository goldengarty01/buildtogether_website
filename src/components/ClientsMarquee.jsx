// "Our Clients": logos scrolling left to right in a continuous loop. A logo with a website opens it
// in a new tab. Logos: public/images/clients (cut from the client list the team supplied).
import './ClientsMarquee.css'

const CLIENTS = [
  // bg: the logo's own background colour, so the card and the logo read as one piece
  { name: 'Vidira', logo: '/images/clients/vidira.png', url: 'https://www.vidira.in/', bg: '#ffffff' },
  { name: 'STARO', logo: '/images/clients/staro.png', url: 'https://www.staroaudio.com/', bg: '#1a1a1a' },
  { name: 'Mellalta', logo: '/images/clients/mellalta.png', url: 'https://mellalta.com/', bg: '#ffffff' },
  { name: 'Krishnayan', logo: '/images/clients/krishnayan.png', url: 'https://www.krishnayan.com/', bg: '#ffffff' },
  { name: 'PlanEase', logo: '/images/clients/planease.png', url: 'https://plan-ease-f6cce845.base44.app/', bg: '#fafafa' },
]

// one "half" of the track holds the list several times so it is wider than any screen;
// the track holds two identical halves and slides by exactly one half, so the loop has no seam
const REPEAT = 3
const HALF = Array.from({ length: REPEAT }, () => CLIENTS).flat()

function Logo({ client, hidden }) {
  const img = <img src={client.logo} alt={hidden ? '' : client.name} loading="lazy" draggable="false" />
  return client.url ? (
    <a
      className="clients__logo"
      style={{ background: client.bg }}
      href={client.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${client.name} website`}
      tabIndex={hidden ? -1 : undefined}
    >
      {img}
    </a>
  ) : (
    <span className="clients__logo" style={{ background: client.bg }} title={client.name}>
      {img}
    </span>
  )
}

export default function ClientsMarquee() {
  return (
    <section className="clients" aria-labelledby="clients-title" data-theme-section="dark">
      <h2 id="clients-title" className="clients__title">
        Our Clients
      </h2>
      <div className="clients__viewport">
        <div className="clients__track">
          {[0, 1].map((copy) => (
            <ul className="clients__set" key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
              {HALF.map((c, i) => (
                // only the first appearance of each client is read out and reachable by keyboard
                <li key={`${c.name}-${i}`} aria-hidden={copy === 1 || i >= CLIENTS.length ? 'true' : undefined}>
                  <Logo client={c} hidden={copy === 1 || i >= CLIENTS.length} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
