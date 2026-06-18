import { Header } from "@/components/Header";
import { HeroBanner } from "@/components/HeroBanner";
import { FilterBar } from "@/components/FilterBar";
import { RecipeGrid } from "@/components/RecipeGrid";
import { Footer } from "@/components/Footer";
import { FamilyMemberForm } from "@/components/FamilyMemberForm";
import { FamilyMemberList } from "@/components/FamilyMemberList";
import { IngredientList } from "@/components/IngredientList";
import { AddIngredientForm } from "@/components/AddIngredientForm";
import { GenerateRecipeButton } from "@/components/GenerateRecipeButton";
import { SavedRecipes } from "@/components/SavedRecipes";

export default function Home() {
  return (
    <div className="app-container">
      <Header />
      <HeroBanner
        title="Chateau Chappell"
        subtitle="Cook smarter with your ingredients"
      />
      <IngredientList />
      <AddIngredientForm />
      <div className="family-section">
        <h2 className="section-heading">Family Preferences</h2>
        <FamilyMemberForm />
        <FamilyMemberList />
      </div>
      <GenerateRecipeButton />
      <FilterBar />
      <SavedRecipes />
      <RecipeGrid />
      <Footer />
    </div>
  );
}
