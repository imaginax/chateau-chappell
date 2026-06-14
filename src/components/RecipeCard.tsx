export interface RecipeData {
  id: string;
  title: string;
  category: string;
  cookTime: string;
  difficulty: string;
  serves: string;
  imageUrl?: string;
}

export function RecipeCard({ recipe }: { recipe: RecipeData }) {
  return (
    <article className="recipe-card">
      <div className="placeholder-image">🍽️</div>
      <div className="recipe-card-body">
        <p className="recipe-card-category">{recipe.category}</p>
        <h3 className="recipe-card-title">{recipe.title}</h3>
        <div className="recipe-card-meta">
          <span className="meta-item">
            <span className="meta-icon">⏱️</span>
            {recipe.cookTime}
          </span>
          <span className="meta-item">
            <span className="meta-icon">📊</span>
            {recipe.difficulty}
          </span>
          <span className="meta-item">
            <span className="meta-icon">🍽️</span>
            {recipe.serves}
          </span>
        </div>
      </div>
    </article>
  );
}
