import Link from "next/link";

const capabilities = [
  { number: "01", title: "Visual workflow builder", description: "Connect triggers and actions on a flexible canvas with drag-and-drop workflow design.", tone: "blue" },
  { number: "02", title: "AI agent nodes", description: "Add AI-powered steps and connect them with the rest of your automation.", tone: "orange" },
  { number: "03", title: "Tools and integrations", description: "Bring tools, language models, and credentials into one workflow workspace.", tone: "teal" },
];

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Synvoraith home"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#capabilities">Platform</a><Link href="/signin">Sign in</Link><Link className="nav-cta" href="/signup">Get started <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> WORKFLOW AUTOMATION PLATFORM</div>
          <h1>Build workflows.<br /><span>Connect intelligence.</span></h1>
          <p className="hero-description">Design visual automations with triggers, actions, AI agents, language models, and tools — all in one workspace.</p>
          <div className="hero-actions"><Link className="primary-button" href="/demo">Try demo — no sign in <span aria-hidden="true">→</span></Link><Link className="secondary-button" href="/signup">Create your workspace</Link><Link className="secondary-button" href="/signin">I already have an account</Link></div>
          <div className="hero-footnote"><span className="status-dot" /> Visual automation, built around your workflow.</div>
        </div>
        <div className="preview-wrap" aria-label="Illustration of a connected workflow">
          <div className="preview-topline"><span className="window-dots"><i /><i /><i /></span><span>WORKFLOW CANVAS</span><span className="preview-live">● EDITOR</span></div>
          <div className="workflow-preview">
            <div className="preview-grid" />
            <div className="preview-node trigger-node"><span className="node-icon">↗</span><div><b>Trigger</b><small>Webhook event</small></div><span className="node-port" /></div>
            <div className="preview-connector connector-one" />
            <div className="preview-node ai-node"><span className="node-icon">✳</span><div><b>AI Agent</b><small>Process input</small></div><span className="node-port" /></div>
            <div className="preview-connector connector-two" />
            <div className="preview-node action-node"><span className="node-icon">⌘</span><div><b>Action</b><small>Send a response</small></div></div>
            <div className="preview-caption"><span>01</span> TRIGGER <span className="caption-line" /><span>02</span> AI PROCESSING <span className="caption-line" /><span>03</span> ACTION</div>
          </div>
          <div className="preview-bottom"><span>Drag · Connect · Automate</span><span>Synvoraith Workflow</span></div>
        </div>
      </section>
      <section className="capabilities-section" id="capabilities">
        <div className="section-heading"><div><div className="eyebrow">THE WORKSPACE</div><h2>Everything connected.</h2></div><p>Start with a trigger, build your logic, and connect the tools that move work forward.</p></div>
        <div className="capability-grid">
          {capabilities.map((item) => <article className={"capability-card " + item.tone} key={item.number}><div className="capability-number">{item.number}</div><div className="capability-arrow" aria-hidden="true">↗</div><h3>{item.title}</h3><p>{item.description}</p></article>)}
        </div>
      </section>
      <footer className="site-footer"><Link className="brand footer-brand" href="/"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link><span>Workflow automation, made visual.</span><span>© {new Date().getFullYear()} Synvoraith AI</span></footer>
    </main>
  );
}
