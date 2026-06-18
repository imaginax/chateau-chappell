"use client";

import { useState } from "react";

export interface GeneratedRecipe {
  id: string;
  title: string;
  description?: string;
  ingredients: Array<{ name: string; quantity: string }>;
  instructions: string[];
  cook_time: string;
  servings: string;
  difficulty: string;
}

interface GeneratedRecipeDisplayProps {
  recipe: GeneratedRecipe;
  onClose: () => void;
  onSave: (recipe: GeneratedRecipe) => void;
  isSaved: boolean;
}

const difficultyColors: Record<string, string> = {
  easy: "#4caf50",
  medium: "#ff9800",
  hard: "#e53935",
};

export function GeneratedRecipeDisplay({
  recipe,
  onClose,
  onSave,
  isSaved,
}: GeneratedRecipeDisplayProps) {
  const [expanded, setExpanded] = useState(false);

  const difficultyColor = difficultyColors[recipe.difficulty.toLowerCase()] || "#ff9800";

  return (
    <div className="generated-recipe-overlay" onClick={onClose}>
      <div className="generated-recipe-card" onClick={(e) => e.stopPropagation()}>
        <button className="generated-recipe-close" onClick={onClose}>
          ✕
        </button>

        <div className="generated-recipe-header">
          <h2 className="generated-recipe-title">{recipe.title}</h2>
          {recipe.description && (
            <p className="generated-recipe-description">{recipe.description}</p>
          )}
        </div>

        <button
          className={`save-recipe-btn ${isSaved ? "saved" : ""}`}
          onClick={() => onSave(recipe)}
        >
          {isSaved ? "❤️ Saved" : "🤍 Save Recipe"}
        </button>

        <div className="generated-recipe-meta">
          <span className="meta-item">
            <span className="meta-icon">⏱️</span>
            {recipe.cook_time}
          </span>
          <span className="meta-item">
            <span className="meta-icon">🍽️</span>
            {recipe.servings}
          </span>
          <span className="meta-item difficulty-badge" style={{ borderColor: difficultyColor }}>
            <span className="meta-icon">📊</span>
            {recipe.difficulty}
          </span>
        </div>

        <div className="generated-recipe-section">
          <h3 className="section-title">
            <span className="section-icon">🥘</span>
            Ingredients
          </h3>
          <ul className="generated-recipe-ingredients">
            {recipe.ingredients.map((item, index) => (
              <li key={index} className="generated-recipe-ingredient-item">
                <span className="ingredient-name">{item.name}</span>
                {item.quantity && <span className="ingredient-quantity">{item.quantity}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="generated-recipe-section">
          <div className="section-title-row">
            <h3 className="section-title">
              <span className="section-icon">📝</span>
              Instructions
            </h3>
            <button
              className="toggle-btn"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show Less" : "Show More"}
            </button>
          </div>
          <ol className="generated-recipe-instructions">
            {(expanded ? recipe.instructions : recipe.instructions.slice(0, 3)).map(
              (step, index) => (
                <li key={index} className="generated-recipe-step">
                  <span className="step-number">{index + 1}</span>
                  <span className="step-text">{step}</span>
                </li>
              )
            )}
          </ol>
          {!expanded && recipe.instructions.length > 3 && (
            <p className="more-instructions">
              ... and {recipe.instructions.length - 3} more steps
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
