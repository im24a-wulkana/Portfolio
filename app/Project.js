export function ExternalLink({ children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
  );
}

// Title, text and links of a project next to how it was built, then its small playable preview
export default function Project({ project, intro, children }) {
  const { name, summary, live, repo, stack, points, note, touchNote } = project;

  return (
    <section className="wrap project" data-map={name}>
      {intro && <p className="minis-intro">{intro}</p>}
      <div className="project-head">
        <div>
          <h3>{name}</h3>
          <p>{summary}</p>
          <div className="links">
            {live && <ExternalLink href={live.href}>{live.label}</ExternalLink>}
            {repo && <ExternalLink href={repo}>View on GitHub</ExternalLink>}
          </div>
        </div>
        <div className="built">
          <p>{stack.join(", ")}</p>
          <ul>
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mini">
        <div className="mini-bar">
          <b>Small preview</b>
          {live && <ExternalLink href={live.href}>{live.full}</ExternalLink>}
        </div>
        {children}
      </div>
      {note && <p className={touchNote ? "note for-mouse" : "note"}>{note}</p>}
      {touchNote && <p className="note for-touch">{touchNote}</p>}
    </section>
  );
}
