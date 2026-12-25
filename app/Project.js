export function ExternalLink({ children, ...props }) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
  );
}

// Title, text and links of a project, then its small playable preview
export default function Project({ project, children }) {
  const { name, summary, live, repo, note, touchNote } = project;

  return (
    <section className="wrap project" data-map={name}>
      <div className="project-head">
        <h3>{name}</h3>
        <p>{summary}</p>
        <div className="links">
          {live && <ExternalLink href={live.href}>{live.label}</ExternalLink>}
          {repo && <ExternalLink href={repo}>View on GitHub</ExternalLink>}
        </div>
      </div>
      <div className="mini">
        <div className="mini-bar">
          {live ? (
            <>
              <span><b>Small preview</b> of {name}, not the full product</span>
              <ExternalLink href={live.href}>{live.full}</ExternalLink>
            </>
          ) : (
            <span><b>Small preview</b> of how this site is built. The full product is the page you are on.</span>
          )}
        </div>
        {children}
      </div>
      {note && <p className={touchNote ? "note for-mouse" : "note"}>{note}</p>}
      {touchNote && <p className="note for-touch">{touchNote}</p>}
    </section>
  );
}
