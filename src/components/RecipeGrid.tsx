import { RecipeCard, RecipeData } from "./RecipeCard";

const recipes: RecipeData[] = [
  {
    id: "1",
    title: "Grilled Halloumi & Summer Vegetable Skewers",
    category: "Vegetarian",
    cookTime: "25 min",
    difficulty: "Easy",
    serves: "4",
  },
  {
    id: "2",
    title: "Fresh Pea & Mint Risotto",
    category: "Quick & Easy",
    cookTime: "30 min",
    difficulty: "Medium",
    serves: "4",
  },
  {
    id: "3",
    title: "Grilled Lamb Cutlets with Herb Salad",
    category: "Dinner",
    cookTime: "20 min",
    difficulty: "Medium",
    serves: "4",
  },
  {
    id: "4",
    title: "Watermelon, Feta & Mint Salad",
    category: "Healthy",
    cookTime: "10 min",
    difficulty: "Easy",
    serves: "4",
  },
  {
    id: "5",
    title: "Summer Berry Pavlova",
    category: "Weekend",
    cookTime: "1 hr",
    difficulty: "Medium",
    serves: "8",
  },
  {
    id: "6",
    title: "Courgette & Herb Fritters",
    category: "Family",
    cookTime: "20 min",
    difficulty: "Easy",
    serves: "4",
  },
  {
    id: "7",
    title: "Grilled Sea Bass with Pesto",
    category: "Dinner",
    cookTime: "25 min",
    difficulty: "Medium",
    serves: "2",
  },
  {
    id: "8",
    title: "Corn & Black Bean Salad",
    category: "Healthy",
    cookTime: "15 min",
    difficulty: "Easy",
    serves: "6",
  },
  {
    id: "9",
    title: "Lemon & Thyme Roasted Chicken",
    category: "Family",
    cookTime: "1 hr 15 min",
    difficulty: "Medium",
    serves: "4",
  },
  {
    id: "10",
    title: "Grilled Peach & Prosciutto Bruschetta",
    category: "Quick & Easy",
    cookTime: "15 min",
    difficulty: "Easy",
    serves: "6",
  },
  {
    id: "11",
    title: "Mediterranean Couscous Salad",
    category: "Vegetarian",
    cookTime: "20 min",
    difficulty: "Easy",
    serves: "4",
  },
  {
    id: "12",
    title: "Grilled Fish Tacos with Avocado Salsa",
    category: "Dinner",
    cookTime: "30 min",
    difficulty: "Easy",
    serves: "4",
  },
];

export function RecipeGrid() {
  return (
    <section>
      <h2 className="section-heading">All Recipes</h2>
      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </section>
  );
}
