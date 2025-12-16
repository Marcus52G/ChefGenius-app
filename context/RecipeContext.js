// context/RecipeContext.js
import React, { createContext, useState } from "react";

export const RecipeContext = createContext();

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState([
    {
      id: "1",
      title: "Ugali & Sukuma Wiki",
      prepTime: "30 min",
      difficulty: "Easy",
      calories: "250 kcal",
      image:
        "https://img.freepik.com/premium-photo/sukuma-wiki-with-ugali-east-african-dish_987268-2812.jpg",
      tags: ["Kenyan", "Vegetarian", "Staple"],
      ingredients: ["Ugali", "Sukuma Wiki", "Salt", "Oil"],
      instructions: [
        "Boil water for Ugali.",
        "Mix sukuma wiki with oil and salt.",
        "Serve together on a plate.",
      ],
    },
    {
      id: "2",
      title: "Pilau",
      prepTime: "50 min",
      difficulty: "Medium",
      calories: "450 kcal",
      image:
        "https://img.freepik.com/premium-photo/traditional-tanzanian-pilau-rice-with-meat-wooden-table_813325-12579.jpg",
      tags: ["Kenyan", "Rice", "Spiced"],
      ingredients: ["Rice", "Meat", "Pilau spices", "Oil"],
      instructions: [
        "Cook meat with spices.",
        "Add rice and cook until fluffy.",
        "Serve hot.",
      ],
    },
    {
      id: "3",
      title: "Chapati",
      prepTime: "25 min",
      difficulty: "Easy",
      calories: "200 kcal",
      image:
        "https://img.freepik.com/free-photo/delicious-indian-chapati-arrangement_23-2149073625.jpg",
      tags: ["Kenyan", "Bread", "Flatbread"],
      ingredients: ["Flour", "Water", "Oil", "Salt"],
      instructions: [
        "Mix flour and water.",
        "Roll into circles.",
        "Cook on a hot pan.",
      ],
    },
    {
      id: "4",
      title: "Mandazi",
      prepTime: "35 min",
      difficulty: "Easy",
      calories: "300 kcal",
      image:
        "https://img.freepik.com/free-photo/african-mandazi-swahili-snack_1232-5678.jpg",
      tags: ["Kenyan", "Street Food", "Sweet"],
      ingredients: ["Flour", "Sugar", "Coconut milk", "Yeast", "Oil"],
      instructions: [
        "Mix flour, sugar, yeast, and coconut milk into a dough.",
        "Let the dough rise for 1 hour.",
        "Cut into triangles and deep fry until golden brown.",
      ],
    },
    {
      id: "5",
      title: "Mutura",
      prepTime: "60 min",
      difficulty: "Hard",
      calories: "500 kcal",
      image:
        "https://img.freepik.com/free-photo/grilled-african-sausage-mutura_1232-9876.jpg",
      tags: ["Kenyan", "Street Food", "Meat"],
      ingredients: ["Goat intestines", "Blood", "Onions", "Spices"],
      instructions: [
        "Clean and prepare goat intestines.",
        "Mix blood with onions and spices, then stuff into intestines.",
        "Grill over charcoal until cooked through.",
      ],
    },
  ]);

  const addRecipe = (recipe) => {
    setRecipes((prev) => [recipe, ...prev]);
  };

  const updateRecipe = (recipeId, updatedData) => {
    setRecipes((prev) =>
      prev.map((recipe) =>
        recipe.id === recipeId ? { ...recipe, ...updatedData } : recipe
      )
    );
  };

  const deleteRecipe = (recipeId) => {
    setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));
  };

  return (
    <RecipeContext.Provider value={{ recipes, addRecipe, updateRecipe, deleteRecipe }}>
      {children}
    </RecipeContext.Provider>
  );
};
