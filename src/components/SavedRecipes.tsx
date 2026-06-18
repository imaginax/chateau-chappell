"use client";

import { useState, useEffect } from "react";
import { GeneratedRecipe } from "./GeneratedRecipeDisplay";
import { RecipeDetail } from "@/data/recipes";

interface SavedRecipesProps {
  onSaveClick?: (recipe: GeneratedRecipe) => void;
}

type SavedRecipeEntry = {
  id: string;
  title: string;
  description?: string;
  ingredients: Array<{ name: string; quantity: string }>;
  instructions: string[];
  cook_time: string;
  servings: string;
  difficulty: string;
  category?: string;
  image_url?: string;
};

function isStaticSaved(data: any): data is SavedRecipeEntry {
  return "category" in data && "cook_time" in data && "servings" in data && "instructions" in data;
}

function isGeneratedSaved(data: any): data is SavedRecipeEntry {
  return "cook_time" in data && "servings" in data && "difficulty" in data && "instructions" in data;
}

export function SavedRecipes({ onSaveClick }: SavedRecipesProps) {
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipeEntry[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const STORAGE_KEY = "saved-recipes";

  useEffect(() => {
    const loadSavedRecipes = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setSavedRecipes(JSON.parse(raw));
        }
      } catch {
        // ignore
      }
    };
    loadSavedRecipes();
    // Listen for storage changes (e.g., from other tabs or components)
    window.addEventListener("storage", loadSavedRecipes);
    window.addEventListener("savedRecipesChanged", loadSavedRecipes);
    return () => {
      window.removeEventListener("storage", loadSavedRecipes);
      window.removeEventListener("savedRecipesChanged", loadSavedRecipes);
    };
  }, []);

  const handleDelete = (recipeId: string) => {
    setSavedRecipes((prev: SavedRecipeEntry[]) => {
      const updated = prev.filter((r: SavedRecipeEntry) => r.id !== recipeId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      // Dispatch a custom event so other components on the same page update
      window.dispatchEvent(new Event("savedRecipesChanged"));
      return updated;
    });
  };

  const handleExpand = (recipeId: string) => {
    setExpandedId(expandedId === recipeId ? null : recipeId);
  };

  const difficultyColors: Record<string, string> = {
    easy: "#4caf50",
    medium: "#ff9800",
    hard: "#e53935",
  };

  if (savedRecipes.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="section-heading">Saved Recipes</h2>
      <div className="recipe-grid">
        {savedRecipes.map((recipe) => (
          <article key={recipe.id} className="saved-recipe-card">
            <div className="saved-recipe-header">
              <h3 className="saved-recipe-title">{recipe.title}</h3>
              <div className="saved-recipe-meta">
                <span className="meta-item">
                  <span className="meta-icon">⏱️</span>
                  {recipe.cook_time}
                </span>
                <span className="meta-item">
                  <span className="meta-icon">🍽️</span>
                  {recipe.servings}
                </span>
                <span className="meta-item difficulty-badge" style={{ borderColor: difficultyColors[recipe.difficulty.toLowerCase()] || "#ff9800" }}>
                  <span className="meta-icon">📊</span>
                  {recipe.difficulty}
                </span>
              </div>
            </div>

            {recipe.description && (
              <p className="saved-recipe-description">{recipe.description}</p>
            )}

            <div className="saved-recipe-section">
              <h4 className="section-title">
                <span className="section-icon">🥘</span>
                Ingredients
              </h4>
              <ul className="saved-recipe-ingredients">
                {recipe.ingredients.map((item, index) => (
                  <li key={index} className="saved-recipe-ingredient-item">
                    <span className="ingredient-name">{item.name}</span>
                    {item.quantity && <span className="ingredient-quantity">{item.quantity}</span>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="saved-recipe-section">
              <div className="section-title-row">
                <h4 className="section-title">
                  <span className="section-icon">📝</span>
                  Instructions
                </h4>
                <button className="toggle-btn" onClick={() => handleExpand(recipe.id)}>
                  {expandedId === recipe.id ? "Show Less" : "Show More"}
                </button>
              </div>
              <ol className="saved-recipe-instructions">
                {(expandedId === recipe.id
                  ? recipe.instructions
                  : recipe.instructions.slice(0, 3)
                ).map((step, index) => (
                  <li key={index} className="saved-recipe-step">
                    <span className="step-number">{index + 1}</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ol>
              {expandedId !== recipe.id && recipe.instructions.length > 3 && (
                <p className="more-instructions">
                  ... and {recipe.instructions.length - 3} more steps
                </p>
              )}
            </div>

            <div className="saved-recipe-actions">
              <button className="delete-saved-recipe-btn" onClick={() => handleDelete(recipe.id)}>
                🗑️ Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
