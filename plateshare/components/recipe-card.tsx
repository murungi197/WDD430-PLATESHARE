import Link from "next/link";

type RecipeCardProps = {
  recipe: {
    id: string;
    title: string;
    description: string;
    prepMinutes: number;
    servings: number;
    owner: { name: string };
    _count: { favorites: number };
  };
};

export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <article className="listing-card">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">
        {recipe.prepMinutes} min · serves {recipe.servings}
      </p>
      <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-950">
        <Link className="underline decoration-emerald-700 underline-offset-4" href={`/recipes/${recipe.id}`}>
          {recipe.title}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{recipe.description}</p>
      <div className="mt-5 flex items-center justify-between gap-3 text-sm text-slate-500">
        <span>By {recipe.owner.name}</span>
        <span aria-label={`${recipe._count.favorites} saves`}>♥ {recipe._count.favorites}</span>
      </div>
    </article>
  );
}
