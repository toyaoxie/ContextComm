import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getScenario, normaliseDials } from "@/lib/scenarios";
import { Room } from "@/components/Room";

// Context dials arrive in the query string, so this page renders per request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = getScenario((await params).id);
  return { title: s ? `Simulation: ${s.title}` : "Simulation" };
}

export default async function SimulatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const s = getScenario((await params).id);
  if (!s) notFound();
  const q = await searchParams;
  const dials = normaliseDials(s, q);
  return <Room scenario={s} initialDials={dials} fresh={q.new === "1"} />;
}
