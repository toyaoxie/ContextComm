import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getScenario, normaliseDials } from "@/lib/scenarios";
import { Room } from "@/components/Room";
import { applyTask, getTask } from "@/lib/curriculum";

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
  const base = getScenario((await params).id);
  if (!base) notFound();
  const q = await searchParams;
  const task = getTask(typeof q.task === "string" ? q.task : undefined);
  const t = task?.scenarioId === base.id ? task : undefined;
  const s = applyTask(base, t?.id);
  const dials = normaliseDials(s, q);
  return <Room key={`${s.id}:${t?.id ?? ""}`} scenario={s} task={t} initialDials={dials} fresh={q.new === "1"} />;
}
