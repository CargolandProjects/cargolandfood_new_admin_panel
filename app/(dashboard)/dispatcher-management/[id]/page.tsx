import DispatcherPageContent from "@/components/dispatcher-management/DispatcherPageContent";

export default async function DispatcherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <DispatcherPageContent dispatcherId={id} />
}
