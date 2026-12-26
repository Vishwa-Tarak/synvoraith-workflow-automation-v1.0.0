import Link from "next/link";
import Workflow from "@/components/Workflow/page";

type WorkflowPageProps = { params: Promise<{ username: string; slug: string }> };

export default async function WorkflowPage({ params }: WorkflowPageProps) {
  const { username, slug } = await params;
  return (
    <main className="editor-shell">
      <header className="editor-topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <div className="editor-breadcrumb"><span>Workspace</span><span>/</span><strong>{slug.replaceAll("_", " ")}</strong></div>
        <Link className="secondary-button" href="/signin">Account</Link>
      </header>
      <div className="editor-content"><Workflow username={username} slug={slug} /></div>
    </main>
  );
}
