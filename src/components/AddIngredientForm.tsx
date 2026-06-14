"use client";

import { useState, useCallback } from "react";

const categories = [
  "Dairy & Eggs",
  "Meat & Fish",
  "Vegetables",
  "Fruit",
  "Grains & Pasta",
  "Herbs & Spices",
  "Oils & Vinegars",
  "Condiments",
  "Other",
];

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

export function AddIngredientForm() {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [error, setError] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      const trimmed = name.trim();
      if (!trimmed) {
        setError("Ingredient name is required");
        return;
      }

      const newIngredient: Ingredient = {
        id: crypto.randomUUID(),
        name: trimmed,
        quantity: quantity.trim(),
        category,
      };

      const ingredients = loadIngredients();
      saveIngredients([...ingredients, newIngredient]);

      setName("");
      setQuantity("");
      setError("");
    },
    [name, quantity, category]
  );

  return (
    <section>
      <h2 className="section-heading">Add Ingredient</h2>
      <form className="ingredient-form" onSubmit={handleSubmit}>
        <div className="ingredient-form-row">
          <label htmlFor="ingredient-name" className="ingredient-form-label">
            Name
          </label>
          <input
            id="ingredient-name"
            type="text"
            className={`ingredient-form-input ${error ? "ingredient-form-input--error" : ""}`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            placeholder="e.g. Olive oil, garlic, tomatoes"
            required
          />
        </div>
        <div className="ingredient-form-row">
          <label htmlFor="ingredient-quantity" className="ingredient-form-label">
            Quantity (optional)
          </label>
          <input
            id="ingredient-quantity"
            type="text"
            className="ingredient-form-input"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 200ml, 3 cloves"
          />
        </div>
        <div className="ingredient-form-row">
          <label htmlFor="ingredient-category" className="ingredient-form-label">
            Category
          </label>
          <select
            id="ingredient-category"
            className="ingredient-form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="ingredient-form-btn">
          + Add Ingredient
        </button>
        {error && <p className="ingredient-form-error">{error}</p>}
      </form>
    </section>
  );
}
