"""Recipe generation module for Chateau Chappell."""

import json
import random
import os
from dataclasses import dataclass, asdict
from typing import List, Optional

@dataclass
class Ingredient:
    name: str
    quantity: str
    unit: str = ""

@dataclass
class FamilyMember:
    name: str
    age: int
    likes: List[str] = None
    dislikes: List[str] = None
    allergies: List[str] = None

    def __post_init__(self):
        if self.likes is None:
            self.likes = []
        if self.dislikes is None:
            self.dislikes = []
        if self.allergies is None:
            self.allergies = []

@dataclass
class FamilyPreference:
    member_name: str
    preference_type: str  # "like" or "dislike"
    item: str

def generate_recipe(
    available_ingredients: List[str],
    family_members: List[dict],
    preferences: List[dict],
    prompt: Optional[str] = None
) -> dict:
    """Generate a recipe based on available ingredients and family preferences."""
    
    # Convert family members and preferences to proper format
    members = []
    for fm in family_members:
        members.append(FamilyMember(
            name=fm["name"],
            age=fm.get("age", 0),
            likes=fm.get("likes", []),
            dislikes=fm.get("dislikes", []),
            allergies=fm.get("allergies", [])
        ))
    
    prefs = []
    for p in preferences:
        prefs.append(FamilyPreference(
            member_name=p["member_name"],
            preference_type=p["preference_type"],
            item=p["item"]
        ))
    
    # Generate a recipe based on available ingredients and preferences
    recipe = {
        "title": generate_recipe_title(available_ingredients, prefs),
        "description": generate_recipe_description(available_ingredients, prefs),
        "ingredients": generate_ingredients(available_ingredients),
        "instructions": generate_instructions(available_ingredients),
        "prep_time": f"{random.randint(10, 30)} minutes",
        "cook_time": f"{random.randint(15, 45)} minutes",
        "servings": random.randint(2, 6),
        "category": random.choice(["Main Course", "Dessert", "Appetizer", "Side Dish"]),
        "family_notes": generate_family_notes(members, prefs)
    }
    
    return recipe

def generate_recipe_title(ingredients: List[str], preferences: List[FamilyPreference]) -> str:
    """Generate a recipe title based on available ingredients."""
    if ingredients:
        return f"Hearty {random.choice(['Roasted', 'Grilled', 'Baked', 'Savory'])} {ingredients[0].title()} Recipe"
    return "Simple Family Recipe"

def generate_recipe_description(ingredients: List[str], preferences: List[FamilyPreference]) -> str:
    """Generate a recipe description."""
    desc = "A delicious and easy recipe perfect for family meals."
    if preferences:
        liked = [p.item for p in preferences if p.preference_type == "like"]
        disliked = [p.item for p in preferences if p.preference_type == "dislike"]
        if liked:
            desc += f" This recipe includes {', '.join(liked[:3])} for those who enjoy these flavors."
        if disliked:
            desc += f" Excludes {', '.join(disliked[:3])} to accommodate dietary preferences."
    return desc

def generate_ingredients(available_ingredients: List[str]) -> List[dict]:
    """Generate a list of ingredients for the recipe."""
    ingredients = []
    for ingredient in available_ingredients[:random.randint(3, 6)]:
        quantity = random.choice(["1", "2", "1/2", "1/4", "3", "4", "5"])
        unit = random.choice(["cup", "tbsp", "tsp", "oz", "g", ""])
        ingredients.append({
            "name": ingredient,
            "quantity": quantity,
            "unit": unit
        })
    return ingredients

def generate_instructions(available_ingredients: List[str]) -> List[str]:
    """Generate cooking instructions."""
    instructions = [
        "Preheat oven to 375°F (190°C).",
        "Prepare all ingredients by washing and chopping as needed.",
        f"Combine {', '.join(available_ingredients[:3])} in a large mixing bowl.",
        "Season with salt and pepper to taste.",
        f"Mix until all ingredients are well combined.",
        f"Transfer to a baking dish and bake for 30-40 minutes.",
        "Let cool for 5 minutes before serving.",
        "Enjoy your delicious homemade meal!"
    ]
    return instructions

def generate_family_notes(members: List[FamilyMember], preferences: List[FamilyPreference]) -> str:
    """Generate notes for family members based on preferences."""
    if not members:
        return ""
    
    notes = []
    for member in members:
        if member.likes:
            notes.append(f"{member.name} likes: {', '.join(member.likes)}")
        if member.dislikes:
            notes.append(f"{member.name} dislikes: {', '.join(member.dislikes)}")
        if member.allergies:
            notes.append(f"{member.name} allergies: {', '.join(member.allergies)}")
    
    return " | ".join(notes)
