"use client";

import { useState, useCallback } from "react";

const categoryIcons: Record<string, string> = {
  "Dairy & Eggs": "🥛",
  "Meat & Fish": "🥩",
  "Vegetables": "🥬",
  "Fruit": "🍎",
  "Grains & Pasta": "🍝",
  "Herbs & Spices": "🌿",
  "Oils & Vinegars": "🫒",
  "Condiments": "🧂",
  "Other": "📦",
};

const categoryColors: Record<string, string> = {
  "Dairy & Eggs": "#8bc34a",
  "Meat & Fish": "#e57373",
  "Vegetables": "#4caf50",
  "Fruit": "#ff9800",
  "Grains & Pasta": "#ffc107",
  "Herbs & Spices": "#66bb6a",
  "Oils & Vinegars": "#ffb74d",
  "Condiments": "#9e9e9e",
  "Other": "#78909c",
};

const STORAGE_KEY = "chateau-ingredient-list";

interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  category: string;
}

function loadIngredients(): Ingredient[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted data
  }
  return [];
}

function saveIngredients(ingredients: Ingredient[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ingredients));
  } catch {
    // ignore quota errors
  }
}

export function IngredientList() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage on mount
  const load = useCallback(() => {
    if (mounted) {
      setIngredients(loadIngredients());
    }
  }, [mounted]);

  // Load on client-side mount
  const ref = useCallback(
    (el: HTMLElement | null) => {
      if (el && !mounted) {
        setMounted(true);
        const saved = loadIngredients();
        if (saved.length > 0) {
          setIngredients(saved);
        }
      }
    },
    [mounted]
  );

  const removeIngredient = useCallback((id: string) => {
    setIngredients((prev) => {
      const next = prev.filter((i) => i.id !== id);
      saveIngredients(next);
      return next;
    });
  }, []);

  // Re-render on localStorage changes (e.g. from another tab)
  if (typeof window !== "undefined") {
    window.addEventListener("storage", load);
  }

  if (ingredients.length === 0) {
    return (
      <section ref={ref}>
        <h2 className="section-heading">My Ingredients</h2>
        <div className="ingredient-empty">
          <p className="ingredient-empty-icon">🧺</p>
          <p className="ingredient-empty-text">
            No ingredients yet. Add some to get started!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref}>
      <h2 className="section-heading">
        My Ingredients <span className="ingredient-count">({ingredients.length})</span>
      </h2>
      <div className="ingredient-grid">
        {ingredients.map((ingredient) => (
          <div key={ingredient.id} className="ingredient-card">
            <div
              className="ingredient-card-header"
              style={{
                backgroundColor: categoryColors[ingredient.category] || "#78909c",
              }}
            >
              <span className="ingredient-card-icon">
                {categoryIcons[ingredient.category] || "📦"}
              </span>
              <span className="ingredient-card-category">
                {ingredient.category}
              </span>
            </div>
            <div className="ingredient-card-body">
              <h3 className="ingredient-card-name">{ingredient.name}</h3>
              {ingredient.quantity && (
                <p className="ingredient-card-quantity">{ingredient.quantity}</p>
              )}
            </div>
            <button
              className="ingredient-remove-btn"
              onClick={() => removeIngredient(ingredient.id)}
              title="Remove ingredient"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
