"use client";

import { useState, useEffect } from "react";
import { GeneratedRecipe, GeneratedRecipeDisplay } from "./GeneratedRecipeDisplay";

interface IngredientItem {
  name: string;
  quantity: string;
}

interface FamilyMemberItem {
  name: string;
  preferences: Array<{
    type: "allergy" | "dislike" | "favorite";
    label: string;
  }>;
}

export function GenerateRecipeButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<GeneratedRecipe | null>(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = localStorage.getItem("saved-recipes");
      if (raw) {
        const savedRecipes: any[] = JSON.parse(raw);
        setSavedRecipeIds(new Set(savedRecipes.map((r: any) => r.id)));
      }
    } catch {
      // ignore
    }
  }, []);

  const isRecipeSaved = recipe ? savedRecipeIds.has(recipe.id) : false;

  const generateRecipe = async () => {
    // Read ingredients from localStorage
    const STORAGE_KEY = "chateau-ingredient-list";
    let ingredients: IngredientItem[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        ingredients = parsed.map((item: any) => ({
          name: item.name,
          quantity: item.quantity || "",
        }));
      }
    } catch {
      // ignore parse errors
    }

    // Read family members from localStorage
    const FAMILY_KEY = "family-preferences";
    let familyMembers: FamilyMemberItem[] = [];
    try {
      const raw = localStorage.getItem(FAMILY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        familyMembers = parsed.map((member: any) => ({
          name: member.name,
          preferences: member.preferences.map((p: any) => ({
            type: p.type,
            label: p.label,
          })),
        }));
      }
    } catch {
      // ignore parse errors
    }

    if (ingredients.length === 0) {
      setError("Add some ingredients first before generating a recipe!");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients, familyMembers }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to generate recipe");
        return;
      }

      setRecipe({ ...data, id: Date.now().toString() });
    } catch (err) {
      setError("Failed to connect to the recipe generator. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRecipe(null);
    setError(null);
  };

  const handleSave = (recipeToSave: GeneratedRecipe) => {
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
  };

  return (
    <div className="generate-recipe-section">
      <button
        className="generate-recipe-btn"
        onClick={generateRecipe}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="spinner">⏳</span>
            Generating Recipe...
          </>
        ) : (
          <>
            <span className="generate-icon">✨</span>
            Generate Recipe
          </>
        )}
      </button>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {recipe && (
        <GeneratedRecipeDisplay
          recipe={recipe}
          onClose={handleClose}
          onSave={handleSave}
          isSaved={isRecipeSaved}
        />
      )}
    </div>
  );
}
