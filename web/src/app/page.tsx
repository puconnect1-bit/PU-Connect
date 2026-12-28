import Link from "next/link";

export default function Home() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="PU-Connect home">
          PU<span>Connect</span>
        </Link>
        <span className="status-pill">New platform in progress</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">BUILT FOR THE PENTVARS COMMUNITY</p>
        <h1 id="hero-title">Campus life, connected.</h1>
        <p className="intro">
          PU-Connect is being rebuilt with a modern TypeScript and React
          platform. The current app stays online while the new experience is
          developed and checked.
        </p>
        <div className="migration-card">
          <div className="migration-icon" aria-hidden="true">
            OK
          </div>
          <div>
            <h2>Migration foundation ready</h2>
            <p>
              Next.js is running. Turso connection is ready to configure; your
              existing database has not been changed.
            </p>
          </div>
        </div>
        <a className="health-link" href="/api/health">
          Check database connection <span aria-hidden="true">-&gt;</span>
        </a>
      </section>

      <footer className="footer">
        <span>PU-Connect</span>
        <span>Marketplace · Community · Campus</span>
      </footer>
    </main>
  );
}
