import Image from "next/image";
import { contact, minisIntro, nav, profile, projects, skills, store } from "./content";
import LiveStats from "./LiveStats";
import Project, { ExternalLink } from "./Project";
import ChoerblidleMini from "./minis/ChoerblidleMini";
import OneRailMini from "./minis/OneRailMini";
import PortfolioMini from "./minis/PortfolioMini";
import RampawsMini from "./minis/RampawsMini";
import VitrineMini from "./minis/VitrineMini";

// Rebuild once a day so the year in the footer stays right
export const revalidate = 86400;

function ContactLinks() {
  return contact.links.map((link) => (
    <ExternalLink key={link.href} href={link.href}>{link.label}</ExternalLink>
  ));
}

// Sections with data-map show up on the page map in the Portfolio preview
export default function Home() {
  return (
    <>
      <header className="wrap" id="profile" data-map="Profile">
        <nav aria-label="Primary">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </nav>
        <div className="hero">
          <h1>{profile.name}</h1>
          <p className="subtitle">{profile.subtitle} <b>{profile.goal}</b></p>
          <div className="links">
            <a className="email-button" href={`mailto:${contact.email}`}>Email me</a>
            <ContactLinks />
          </div>
        </div>
      </header>

      <main>
        <div id="projects">
          <h2 className="sr-only">Projects</h2>
          <div className="wrap">
            <p className="minis-intro">{minisIntro}</p>
          </div>
          <Project project={projects.vitrine}><VitrineMini /></Project>
          <Project project={projects.onerail}><OneRailMini /></Project>
          <Project project={projects.rampaws}><RampawsMini /></Project>
          <Project project={projects.choerblidle}><ChoerblidleMini /></Project>
          <Project project={projects.portfolio}><PortfolioMini /></Project>
        </div>

        <section className="wrap" id="experience" data-map="Experience">
          <div className="block store">
            <div>
              <h2>Experience</h2>
              <h3>{store.title}</h3>
              <p>{store.text}</p>
              <ExternalLink className="store-link" href={store.href}>Visit store</ExternalLink>
              <p className="note">Run through Instagram</p>
            </div>
            <div className="store-pieces">
              {store.pieces.map((piece) => (
                <ExternalLink key={piece.src} href={piece.href}>
                  <Image src={piece.src} alt="" width={1536} height={2048} sizes="(max-width: 560px) 110px, (max-width: 900px) 33vw, 230px" />
                  <span>{piece.label}</span>
                </ExternalLink>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap" id="about" data-map="About">
          <div className="block">
            <div className="about">
              <h2>{profile.title}</h2>
              <dl className="facts">
                {profile.facts.map((fact) => (
                  <div key={fact.name}>
                    <dt>{fact.name}</dt>
                    <dd>{fact.text}</dd>
                  </div>
                ))}
              </dl>
              <div className="about-text">
                {profile.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <a className="email-button" href={`mailto:${contact.email}`}>Email me</a>
              </div>
            </div>
            <LiveStats />
          </div>
        </section>

        <section className="wrap" id="skills" data-map="Skills">
          <div className="block">
            <h2>Skills</h2>
            <div className="skills">
              {skills.map((group) => (
                <div key={group.name}>
                  <h3>{group.name}</h3>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap" id="contact" data-map="Contact">
          <div className="block">
            <h2>Contact</h2>
            <a className="mail" href={`mailto:${contact.email}`}>{contact.email}</a>
            <div className="links"><ContactLinks /></div>
          </div>
        </section>
      </main>

      <footer className="wrap">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </>
  );
}
