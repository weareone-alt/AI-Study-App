import { StudyPackViewer } from "@/features/study/study-pack-viewer";

export default async function StudyPackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <StudyPackViewer packId={id} />;
}
