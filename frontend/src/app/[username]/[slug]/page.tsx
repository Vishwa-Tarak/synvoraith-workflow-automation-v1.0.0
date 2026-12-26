import Workflow from "@/components/Workflow/page";

type WorkflowPageProps = {
  params: Promise<{
    username: string;
    slug: string;
  }>;
};

export default async function WorkflowPage({ params }: WorkflowPageProps) {
  const { username, slug } = await params;

  console.log("username:", username);
  console.log("slug:", slug);

  return (
    <>
      <p>Hello Workflow</p>
      <div>
        <p>Username: {username}</p>
        <p>Slug: {slug}</p>
        <Workflow username={username} slug={slug} />
      </div>
    </>
  );
}
