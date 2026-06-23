import { ArenaViewer } from "@/features/arena/arena-viewer";

export default async function ArenaPackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ArenaViewer packId={id} />;
}
