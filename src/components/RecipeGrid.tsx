import { RecipeCard } from "./RecipeCard";
import { recipes } from "@/data/recipes";

export function RecipeGrid() {
  return (
    <section>
      <h2 className="section-heading">All Recipes</h2>
      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </section>
  );
}
