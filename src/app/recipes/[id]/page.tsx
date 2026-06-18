"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { recipes, recipeDetails, RecipeDetail } from "@/data/recipes";
import { GeneratedRecipe, GeneratedRecipeDisplay } from "@/components/GeneratedRecipeDisplay";

const STORAGE_KEY = "saved-recipes";

const difficultyColors: Record<string, string> = {
  easy: "#4caf50",
  medium: "#ff9800",
  hard: "#e53935",
};

function isStaticRecipe(data: any): data is RecipeDetail {
  return "category" in data && "cookTime" in data && "serves" in data;
}

function isGeneratedRecipe(data: any): data is GeneratedRecipe {
  return "cook_time" in data && "servings" in data && "difficulty" in data;
}

function recipeToGenerated(data: RecipeDetail): GeneratedRecipe {
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    ingredients: data.ingredients,
    instructions: data.instructions,
    cook_time: data.cookTime,
    servings: data.serves,
    difficulty: data.difficulty,
  };
}

// Helper to resolve async params for Next.js 14 App Router
// In Next.js 14, params.id is string | string[] (not Promise)
// In Next.js 15+, params.id is Promise<string | undefined> | string | undefined
// This helper handles both cases.
function useAsyncParams<T extends Record<string, any>>({
  params,
}: {
  params: T;
}): T {
  const [resolved, setResolved] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    const entries = Object.entries(params);
    // Check if any values are Promises (Next.js 15+)
    const hasPromises = entries.some(([_, v]) => typeof v === "object" && v !== null && "then" in v);
    if (!hasPromises) {
      // Next.js 14: params are plain strings/arrays
      const result: Record<string, string | undefined> = {};
      for (const [key, value] of entries) {
        if (typeof value === "string") {
          result[key] = value;
        } else if (Array.isArray(value)) {
          result[key] = value[0]; // Take first element if array
        }
      }
      setResolved(result);
    } else {
      // Next.js 15+: params are Promises
      const promises = entries.map(([key, value]) => {
        if (typeof value === "object" && value !== null && "then" in value) {
          return (value as Promise<string | undefined>).then((v) => ({ key, value: v ?? undefined }));
        }
        return Promise.resolve({ key, value: value as string | undefined });
      });
      Promise.all(promises).then((results) => {
        const newResolved: Record<string, string | undefined> = {};
        for (const { key, value } of results) {
          newResolved[key] = value;
        }
        setResolved(newResolved);
      });
    }
  }, [params]);

  return Object.assign({}, params, resolved) as T;
}

export default function RecipeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const resolvedParams = useAsyncParams({ params: params as Record<string, any> });
  const recipeId = resolvedParams.id as string | undefined;

  const [loading, setLoading] = useState(true);
  const [recipe, setRecipe] = useState<RecipeDetail | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<GeneratedRecipe | null>(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (recipeId) {
      const found = recipeDetails[recipeId];
      console.log("DEBUG: recipeId =", recipeId, "type =", typeof recipeId, "found =", found);
      console.log("DEBUG: recipeDetails keys =", Object.keys(recipeDetails));
      setRecipe(found || null);
    }
    setLoading(false);
  }, [recipeId]);

  useEffect(() => {
    const loadSavedIds = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const savedRecipes: any[] = JSON.parse(raw);
          setSavedRecipeIds(new Set(savedRecipes.map((r: any) => r.id)));
        }
      } catch {
        // ignore
      }
    };
    loadSavedIds();
    // Listen for storage changes (e.g., from other tabs or components)
    window.addEventListener("storage", loadSavedIds);
    window.addEventListener("savedRecipesChanged", loadSavedIds);
    return () => {
      window.removeEventListener("storage", loadSavedIds);
      window.removeEventListener("savedRecipesChanged", loadSavedIds);
    };
  }, []);

  const handleSave = (recipeToSave: GeneratedRecipe) => {
    setSaving(recipeToSave.id);
    const STORAGE_KEY = "saved-recipes";
    let savedRecipes: any[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        savedRecipes = JSON.parse(raw);
      }
    } catch {
      // ignore
    }
    const exists = savedRecipes.some((r: any) => r.id === recipeToSave.id);
    if (exists) {
      savedRecipes = savedRecipes.filter((r: any) => r.id !== recipeToSave.id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRecipes));
    } else {
      savedRecipes.push(recipeToSave);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRecipes));
    }
    setSavedRecipeIds((prev) => {
      const next = new Set(prev);
      if (exists) next.delete(recipeToSave.id);
      else next.add(recipeToSave.id);
      return next;
    });
    // Dispatch a custom event so other components on the same page update
    window.dispatchEvent(new Event("savedRecipesChanged"));
    setSaving(null);
  };

  const handleGenerate = async () => {
    if (!recipe) return;

    const INGREDIENTS_KEY = "chateau-ingredient-list";
    let ingredients: any[] = [];
    try {
      const raw = localStorage.getItem(INGREDIENTS_KEY);
      if (raw) ingredients = JSON.parse(raw);
    } catch {}

    if (ingredients.length === 0) {
      alert("Add some ingredients first before generating a recipe!");
      return;
    }

    const FAMILY_KEY = "family-preferences";
    let familyMembers: any[] = [];
    try {
      const raw = localStorage.getItem(FAMILY_KEY);
      if (raw) familyMembers = JSON.parse(raw);
    } catch {}

    setGenerating(true);
    try {
      const response = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients, familyMembers }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to generate recipe");
        return;
      }

      setGeneratedRecipe({ ...data, id: Date.now().toString() });
    } catch {
      alert("Failed to connect to the recipe generator. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const isSaved = recipe ? savedRecipeIds.has(recipe.id) : false;

  const handleSaveStatic = () => {
    if (!recipe) return;
    const generated = recipeToGenerated(recipe);
    handleSave(generated);
  };

  const handleGeneratedSave = (generatedRecipeToSave: GeneratedRecipe) => {
    handleSave(generatedRecipeToSave);
  };

  const handleGeneratedClose = () => {
    setGeneratedRecipe(null);
  };

  const isGeneratedSaved = generatedRecipe ? savedRecipeIds.has(generatedRecipe.id) : false;

  if (loading) {
    return (
      <div className="app-container" style={{ padding: "40px 0" }}>
        <div className="skeleton" style={{ height: "400px" }}></div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="app-container" style={{ padding: "40px 0", textAlign: "center" }}>
        <h2 className="section-heading">Recipe not found</h2>
        <button
          className="generate-recipe-btn"
          onClick={() => router.push("/")}
          style={{ marginTop: "16px" }}
        >
          Go Back
        </button>
      </div>
    );
  }

  const difficultyColor = difficultyColors[recipe.difficulty.toLowerCase()] || "#ff9800";

  return (
    <div className="app-container" style={{ padding: "40px 0" }}>
      <button
        className="back-btn"
        onClick={() => router.push("/")}
        style={{
          background: "none",
          border: "none",
          color: "var(--green-primary)",
          fontSize: "0.9rem",
          cursor: "pointer",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        ← Back to recipes
      </button>

      <article className="recipe-card" style={{ marginBottom: "32px", cursor: "default" }}>
        <div className="placeholder-image">🍽️</div>
        <div className="recipe-card-body">
          <p className="recipe-card-category">{recipe.category}</p>
          <h2 className="recipe-card-title" style={{ fontSize: "1.3rem", marginBottom: "12px" }}>
            {recipe.title}
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "12px", fontSize: "0.95rem" }}>
            {recipe.description}
          </p>
          <div className="recipe-card-meta" style={{ marginBottom: "16px" }}>
            <span className="meta-item">
              <span className="meta-icon">⏱️</span>
              {recipe.cookTime}
            </span>
            <span className="meta-item difficulty-badge" style={{ borderColor: difficultyColor }}>
              <span className="meta-icon">📊</span>
              {recipe.difficulty}
            </span>
            <span className="meta-item">
              <span className="meta-icon">🍽️</span>
              {recipe.serves}
            </span>
          </div>

          <button
            className={`save-recipe-btn ${isSaved ? "saved" : ""}`}
            onClick={handleSaveStatic}
            disabled={saving === recipe.id}
          >
            {saving === recipe.id ? (
              <>⏳ Saving...</>
            ) : isSaved ? (
              <>❤️ Saved</>
            ) : (
              <>🤍 Save Recipe</>
            )}
          </button>

          <div className="generated-recipe-section">
            <h3 className="section-title">
              <span className="section-icon">🥘</span>
              Ingredients
            </h3>
            <ul className="generated-recipe-ingredients" style={{ marginTop: "8px" }}>
              {recipe.ingredients.map((item, index) => (
                <li key={index} className="generated-recipe-ingredient-item">
                  <span className="ingredient-name">{item.name}</span>
                  {item.quantity && <span className="ingredient-quantity">{item.quantity}</span>}
                </li>
              ))}
            </ul>
          </div>

          <div className="generated-recipe-section" style={{ marginTop: "16px" }}>
            <h3 className="section-title">
              <span className="section-icon">📝</span>
              Instructions
            </h3>
            <ol className="generated-recipe-instructions" style={{ marginTop: "8px" }}>
              {recipe.instructions.map((step, index) => (
                <li key={index} className="generated-recipe-step">
                  <span className="step-number">{index + 1}</span>
                  <span className="step-text">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            className="generate-recipe-btn"
            onClick={handleGenerate}
            disabled={generating}
            style={{ marginTop: "24px", width: "100%" }}
          >
            {generating ? (
              <>
                <span className="spinner">⏳</span>
                Generating...
              </>
            ) : (
              <>
                <span className="generate-icon">✨</span>
                Generate a custom recipe based on this
              </>
            )}
          </button>
        </div>
      </article>

      {generatedRecipe && (
        <GeneratedRecipeDisplay
          recipe={generatedRecipe}
          onClose={handleGeneratedClose}
          onSave={handleGeneratedSave}
          isSaved={isGeneratedSaved}
        />
      )}
    </div>
  );
}
