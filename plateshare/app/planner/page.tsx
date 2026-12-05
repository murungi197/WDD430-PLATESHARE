import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { MealPlanBoard } from "@/components/meal-plan-board";
import { requireMember } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

type PlannerPageProps = { searchParams: Promise<{ week?: string | string[] }> };

export default function MealPlannerPage({ searchParams }: PlannerPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <Suspense fallback={<p role="status">Loading your meal plan…</p>}>
        <WeeklyPlan searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function WeeklyPlan({ searchParams }: PlannerPageProps) {
  await connection();
  const member = await requireMember("/planner");
  const params = await searchParams;
  const weekParam = Array.isArray(params.week) ? params.week[0] : params.week;
  const start = getMonday(weekParam);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  const previous = new Date(start);
  previous.setUTCDate(previous.getUTCDate() - 7);
  const next = new Date(start);
  next.setUTCDate(next.getUTCDate() + 7);

  const [recipes, entries] = await Promise.all([
    prisma.recipe.findMany({
      select: { id: true, title: true },
      orderBy: { title: "asc" },
      take: 200,
    }),
    prisma.mealPlanEntry.findMany({
      where: { memberId: member.id, date: { gte: start, lt: end } },
      select: { id: true, recipeId: true, date: true, slot: true },
    }),
  ]);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() + index);
    const dateKey = date.toISOString().slice(0, 10);
    return {
      date: dateKey,
      label: new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(date),
    };
  });

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">Make the week easier</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Weekly meal planner</h1>
          <p className="mt-3 text-slate-600">Pick a recipe for breakfast, lunch, and dinner. Each slot can be changed or cleared.</p>
        </div>
        <div className="flex gap-2">
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold" href={`/planner?week=${previous.toISOString().slice(0, 10)}`}>Previous week</Link>
          <Link className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold" href={`/planner?week=${next.toISOString().slice(0, 10)}`}>Next week</Link>
        </div>
      </div>
      {recipes.length ? (
        <MealPlanBoard
          days={days}
          entries={entries.map((entry) => ({ ...entry, date: entry.date.toISOString().slice(0, 10) }))}
          recipes={recipes}
        />
      ) : (
        <div className="mt-7 rounded-2xl bg-white p-7 text-center">
          <p className="text-slate-700">Add a community recipe to get started with your plan.</p>
          <Link className="mt-4 inline-flex rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white" href="/recipes">Browse recipes</Link>
        </div>
      )}
    </section>
  );
}

function getMonday(value?: string) {
  const date = value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00.000Z`)
    : new Date();
  if (!Number.isFinite(date.getTime())) return getMonday();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date;
}
