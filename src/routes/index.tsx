import { createFileRoute } from "@tanstack/react-router";
import { DeskApp } from "@/components/desk/desk-app";
import { getSnapshot } from "@/lib/market/snapshot";

export const Route = createFileRoute("/")({
  loader: () => getSnapshot(),
  component: Home,
});

function Home() {
  const initial = Route.useLoaderData();
  return <DeskApp initial={initial} />;
}
