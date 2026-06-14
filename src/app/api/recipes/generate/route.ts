import { NextRequest, NextResponse } from "next/server";
import { execSync } from "child_process";
import path from "path";
import fs from "fs";

export interface IngredientItem {
  name: string;
  quantity: string;
  category?: string;
}

export interface FamilyMemberItem {
  name: string;
  preferences: Array<{
    type: "allergy" | "dislike" | "favorite";
    label: string;
  }>;
}

export interface RecipeResponse {
  title: string;
  description?: string;
  ingredients: Array<{ name: string; quantity: string }>;
  instructions: string[];
  cook_time: string;
  servings: string;
  difficulty: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ingredients: IngredientItem[] = body.ingredients || [];
    const familyMembers: FamilyMemberItem[] = body.familyMembers || [];

    if (ingredients.length === 0) {
      return NextResponse.json(
        { error: "No ingredients provided" },
        { status: 400 }
      );
    }

    // Write a Python script that reads JSON from stdin
    const scriptContent = `
import sys
import json

# Get the script directory for resolving the recipe_generator module
script_dir = sys.path[0] if sys.path[0] else "."
sys.path.insert(0, script_dir)

from recipe_generator import generate_recipe, Ingredient, FamilyMember, FamilyPreference

# Read data from stdin
data = json.loads(sys.stdin.read())
ingredients_data = data.get("ingredients", [])
members_data = data.get("familyMembers", [])

ingredients = [
    Ingredient(name=i["name"], quantity=i.get("quantity", ""))
    for i in ingredients_data
]

members = [
    FamilyMember(
        name=m["name"],
        preferences=[
            FamilyPreference(type=p["type"], label=p["label"])
            for p in m.get("preferences", [])
        ]
    )
    for m in members_data
]

try:
    recipe = generate_recipe(ingredients, members, temperature=0.5, max_tokens=1024)
    output = {
        "title": recipe.title,
        "description": recipe.description,
        "ingredients": recipe.ingredients,
        "instructions": recipe.instructions,
        "cook_time": recipe.cook_time,
        "servings": recipe.servings,
        "difficulty": recipe.difficulty,
    }
    print(json.dumps(output))
except Exception as e:
    print(json.dumps({"error": str(e)}), file=sys.stderr)
    sys.exit(1)
`;

    // Write the script to a temp file
    const tempScriptPath = path.join(
      process.env.TMPDIR || "/tmp",
      `generate_recipe_${Date.now()}.py`
    );
    fs.writeFileSync(tempScriptPath, scriptContent);

    try {
      // Build the JSON payload for the Python script
      const payload = JSON.stringify({
        ingredients: ingredients.map((i) => ({
          name: i.name,
          quantity: i.quantity,
        })),
        familyMembers: familyMembers.map((m) => ({
          name: m.name,
          preferences: m.preferences.map((p) => ({
            type: p.type,
            label: p.label,
          })),
        })),
      });

      // Run the Python script with the venv activated, passing data via stdin
      const venvBin = path.join(
        process.env.HOME || "/home/hermesagent",
        ".hermes",
        "hermes-agent",
        "venv",
        "bin",
        "python3"
      );
      const result = execSync(
        `${venvBin} "${tempScriptPath}"`,
        {
          timeout: 300_000, // 5 minute timeout
          encoding: "utf-8",
          input: payload, // Pass data via stdin
          env: {
            ...process.env,
            PYTHONPATH: path.join(
              process.env.HOME || "/home/hermesagent",
              ".hermes",
              "kanban",
              "workspaces",
              "t_663b3b4b"
            ),
          },
        }
      );

      const parsed = JSON.parse(result.trim());
      if (parsed.error) {
        return NextResponse.json(
          { error: parsed.error },
          { status: 500 }
        );
      }

      return NextResponse.json(parsed);
    } finally {
      // Clean up the temp script
      try {
        fs.unlinkSync(tempScriptPath);
      } catch {
        // ignore cleanup errors
      }
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to generate recipe";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
