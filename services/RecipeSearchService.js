// services/RecipeSearchService.js
/**
 * Recipe Search Service
 * Searches both local app recipes and external sources (TheMealDB, etc.)
 */

// External API endpoints
const THEMEALDB_API = "https://www.themealdb.com/api/json/v1/1";

/**
 * Search TheMealDB for recipes by ingredient
 */
export const searchByIngredientExternal = async (ingredient) => {
  try {
    const response = await fetch(
      `${THEMEALDB_API}/filter.php?i=${ingredient}`
    );
    const data = await response.json();
    
    if (data.meals) {
      return data.meals.map((meal) => ({
        id: `external-${meal.idMeal}`,
        title: meal.strMeal,
        image: meal.strMealThumb,
        source: "TheMealDB",
        sourceUrl: `https://www.themealdb.com/meal/${meal.idMeal}`,
        prepTime: "Varies",
        difficulty: "Unknown",
        tags: ["External", "Search Result"],
        calories: "Not specified",
        ingredients: [ingredient],
        instructions: ["Visit source for full recipe"],
        rating: 0,
        reviews: 0,
      }));
    }
    return [];
  } catch (error) {
    console.error("Error searching by ingredient:", error);
    return [];
  }
};

/**
 * Search TheMealDB for recipes by name
 */
export const searchByNameExternal = async (query) => {
  try {
    const response = await fetch(
      `${THEMEALDB_API}/search.php?s=${query}`
    );
    const data = await response.json();
    
    if (data.meals) {
      return data.meals.map((meal) => ({
        id: `external-${meal.idMeal}`,
        title: meal.strMeal,
        image: meal.strMealThumb,
        source: "TheMealDB",
        sourceUrl: `https://www.themealdb.com/meal/${meal.idMeal}`,
        category: meal.strCategory,
        area: meal.strArea,
        prepTime: "Varies",
        difficulty: "Unknown",
        tags: ["External", "Search Result"],
        calories: "Not specified",
        ingredients: extractIngredients(meal),
        instructions: meal.strInstructions || ["Visit source for full recipe"],
        rating: 0,
        reviews: 0,
      }));
    }
    return [];
  } catch (error) {
    console.error("Error searching by name:", error);
    return [];
  }
};

/**
 * Get random recipe from TheMealDB
 */
export const getRandomRecipeExternal = async () => {
  try {
    const response = await fetch(`${THEMEALDB_API}/random.php`);
    const data = await response.json();
    
    if (data.meals && data.meals[0]) {
      const meal = data.meals[0];
      return {
        id: `external-${meal.idMeal}`,
        title: meal.strMeal,
        image: meal.strMealThumb,
        source: "TheMealDB",
        sourceUrl: `https://www.themealdb.com/meal/${meal.idMeal}`,
        category: meal.strCategory,
        area: meal.strArea,
        prepTime: "Varies",
        difficulty: "Unknown",
        tags: ["External", "Discovery"],
        calories: "Not specified",
        ingredients: extractIngredients(meal),
        instructions: meal.strInstructions || "Visit source for full recipe",
        rating: 0,
        reviews: 0,
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching random recipe:", error);
    return null;
  }
};

/**
 * Search by category (Breakfast, Dessert, etc.)
 */
export const searchByCategoryExternal = async (category) => {
  try {
    const response = await fetch(
      `${THEMEALDB_API}/filter.php?c=${category}`
    );
    const data = await response.json();
    
    if (data.meals) {
      return data.meals.slice(0, 5).map((meal) => ({
        id: `external-${meal.idMeal}`,
        title: meal.strMeal,
        image: meal.strMealThumb,
        source: "TheMealDB",
        sourceUrl: `https://www.themealdb.com/meal/${meal.idMeal}`,
        prepTime: "Varies",  
        difficulty: "Unknown",
        tags: ["External", category],
        calories: "Not specified",
        ingredients: [],
        instructions: ["Visit source for full recipe"],
        rating: 0,
        reviews: 0,
      }));
    }
    return [];
  } catch (error) {
    console.error("Error searching by category:", error);
    return [];
  }
};

/**
 * Extract ingredients from TheMealDB meal object
 */
function extractIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    if (ingredient) {
      ingredients.push(ingredient);
    }
  }
  return ingredients;
}

/**
 * Combined search: local + external
 * Returns results from both sources with local results weighted higher
 */
export const combinedSearch = async (localRecipes, query) => {
  // Search local recipes
  const localResults = localRecipes.filter(
    (recipe) =>
      recipe.title.toLowerCase().includes(query.toLowerCase()) ||
      recipe.ingredients.some((ing) =>
        ing.toLowerCase().includes(query.toLowerCase())
      )
  );

  // Search external sources
  const externalResults = await searchByNameExternal(query);

  // Combine: prioritize local results
  return {
    local: localResults,
    external: externalResults,
    combined: [...localResults, ...externalResults],
  };
};

/**
 * Search by multiple ingredients
 */
export const searchByMultipleIngredients = async (ingredients) => {
  let allResults = [];

  // Search for each ingredient on external API
  for (const ingredient of ingredients) {
    const results = await searchByIngredientExternal(ingredient);
    allResults = [...allResults, ...results];
  }

  // Remove duplicates and return top 5
  const uniqueResults = Array.from(
    new Map(allResults.map((item) => [item.id, item])).values()
  );

  return uniqueResults.slice(0, 5);
};

export default {
  searchByIngredientExternal,
  searchByNameExternal,
  getRandomRecipeExternal,
  searchByCategoryExternal,
  combinedSearch,
  searchByMultipleIngredients,
};
