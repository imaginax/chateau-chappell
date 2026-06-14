# Chateau Chappell — Pantry to Plate

Cook smarter with your ingredients. Generate recipes tailored to your pantry and family preferences.

## Features

- **Ingredient tracking** — Add ingredients to your pantry with name, quantity, and category
- **Family preferences** — Set allergies, dislikes, and favorites for family members
- **Recipe generation** — Generate recipes based on your ingredients and family preferences using a local LLM
- **Recipe browsing** — Browse curated recipe cards with category, cook time, and difficulty ratings

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS (custom styling)
- llama-cpp-python (local LLM inference)
- MiniCPM5-1B Q4_K_M (1B parameter model, CPU-only)

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Install the local LLM model (MiniCPM5-1B-Q4_K_M):
   ```
   huggingface-cli download --local-dir ~/.hermes/mnemosyne/models MiniCPM5-1B-Q4_K_M.gguf
   ```

3. Set the model path (optional, defaults to the above):
   ```
   export CHATEAU_MODEL_PATH=/path/to/MiniCPM5-1B-Q4_K_M.gguf
   ```

4. Set PYTHONPATH to the recipe generator module:
   ```
   export PYTHONPATH=/path/to/kanban/workspaces/t_663b3b4b:$PYTHONPATH
   ```

5. Start the development server:
   ```
   npm run dev
   ```

## API

### POST /api/recipes/generate

Generate a recipe based on your ingredients and family preferences.

**Request body:**
```json
{
  "ingredients": [
    { "name": "chicken breast", "quantity": "500g" },
    { "name": "garlic", "quantity": "3 cloves" }
  ],
  "familyMembers": [
    {
      "name": "Mum",
      "preferences": [
        { "type": "allergy", "label": "nuts" },
        { "type": "dislike", "label": "liver" }
      ]
    }
  ]
}
```

**Response:**
```json
{
  "title": "Garlic Herb Chicken",
  "description": "A simple roasted chicken with garlic and herbs",
  "ingredients": [
    { "name": "chicken breast", "quantity": "500g" },
    { "name": "garlic", "quantity": "3 cloves" },
    { "name": "olive oil", "quantity": "2 tbsp" },
    { "name": "rosemary", "quantity": "1 sprig" }
  ],
  "instructions": [
    "Preheat oven to 200C",
    "Rub chicken with olive oil, garlic, and rosemary",
    "Roast for 20-25 minutes until golden",
    "Serve with lemon wedges"
  ],
  "cook_time": "25 minutes",
  "servings": "2",
  "difficulty": "easy"
}
```

## Deployment

The app is configured with `output: "standalone"` for standalone deployment:

```
npm run build
node .next/standalone/server.js
```

## License

MIT
