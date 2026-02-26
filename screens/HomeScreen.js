// screens/HomeScreen.js
import React, { useState, useContext, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { collection, query, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { RecipeContext } from "../context/RecipeContext";
import { AuthContext } from "../context/AuthContext";
import { CATEGORIES } from "../constants";
import RecipeCard from "./RecipeCard";

// ✅ IMAGE MAP — all local assets registered here
const imageMap = {
  "ugali & sukuma wiki": require("../assets/images/Ugali & Sukuma Wiki.png"),
  "ugali": require("../assets/images/Ugali & Sukuma Wiki.png"),
  "pilau": require("../assets/images/pilau.png.jpg"),
  "mutura": require("../assets/images/mutura.png.jpg"),
  "kmutura": require("../assets/images/kmutura.jpg"),
  "nyama choma": require("../assets/images/nyam choma.png.jpg"),
  "kenyan succotash": require("../assets/images/succotash.png.jpg"),
  "egg delicacy": require("../assets/images/view-delicious-egg-dish.jpg"),
  "fried meat with rice": require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
  "chapati": require("../assets/images/Chapati.jpg"),
  "githeri": require("../assets/images/Githeri.jpg"),
  "githeri with vegetables": require("../assets/images/succotash.png.jpg"),
  "irio": require("../assets/images/Mukimo.jpg"),
  "kachumbari": require("../assets/images/Kachumbari.jpg"),
  "samosa": require("../assets/images/Samosa.jpg"),
  "mandazi": require("../assets/images/Mandazi.jpg"),
  "matoke": require("../assets/images/Mukimo.jpg"),
  "sukuma wiki stir-fry": require("../assets/images/Ugali & Sukuma Wiki.png"),
  "kenyan beef stew": require("../assets/images/beef stew with chopped potatoes.jpg"),
  "ugali with nyama": require("../assets/images/Ugali Nyama.jpg"),
  "beans stew": require("../assets/images/Beans.jpg"),
  "grilled fish": require("../assets/images/Grilled Fish.jpg"),
  "roasted pumpkin": require("../assets/images/Roasted Pumpkin.jpg"),
};

// Fallback image for recipes not found in the map
const DEFAULT_IMAGE = require("../assets/images/Ugali & Sukuma Wiki.png");

// ✅ Helper: resolve image safely from a Firestore recipe
function resolveImage(recipe) {
  // If image is already a local require() (number), use it directly
  if (typeof recipe.image === "number") return recipe.image;

  // If image is a valid remote URL, return it as a uri source
  if (typeof recipe.image === "string" && recipe.image.startsWith("http")) {
    return { uri: recipe.image };
  }

  // Try to match by title in imageMap
  if (recipe.title) {
    const key = recipe.title.trim().toLowerCase();
    if (imageMap[key]) return imageMap[key];
  }

  // Try to match by image string field in imageMap
  if (typeof recipe.image === "string" && recipe.image.trim()) {
    const key = recipe.image.trim().toLowerCase();
    if (imageMap[key]) return imageMap[key];
  }

  // Fallback
  return DEFAULT_IMAGE;
}

// Default Kenyan recipes to ensure Home shows more food types
const defaultKenyanRecipes = [
  {
    id: "ugali-1",
    title: "Ugali & Sukuma Wiki",
    description: "Maize porridge served with sautéed collard greens.",
    image: require("../assets/images/Ugali & Sukuma Wiki.png"),
    tags: ["Kenyan", "Dinner", "Vegetarian"],
    prepTime: "30 mins",
    difficulty: "Easy",
    calories: "350",
    ingredients: [
      "2 cups maize flour",
      "4 cups water",
      "1 bunch sukuma wiki (collard greens)",
      "1 tbsp oil",
      "Salt to taste",
    ],
    instructions: [
      "Bring water to a boil in a heavy pot.",
      "Gradually add maize flour while stirring to avoid lumps.",
      "Cook and stir until thick and smooth; reduce heat and simmer briefly.",
      "Sauté chopped sukuma wiki in oil with a pinch of salt until tender.",
      "Serve ugali hot with sukuma wiki on the side.",
    ],
  },
  {
    id: "pilau-1",
    title: "Pilau",
    description: "Fragrant spiced rice with meat and aromatic spices.",
    image: require("../assets/images/pilau.png.jpg"),
    tags: ["Kenyan", "Spiced", "Rice"],
    prepTime: "50 mins",
    difficulty: "Medium",
    calories: "520",
    ingredients: [
      "2 cups basmati rice",
      "500g beef or chicken",
      "2 onions, sliced",
      "2 tbsp pilau masala",
      "3 cups water",
      "Salt to taste",
    ],
    instructions: [
      "Fry onions until golden brown, then add meat and brown.",
      "Stir in pilau masala and cook briefly to release aromas.",
      "Add rice and water, bring to a boil, then simmer until rice is cooked.",
      "Fluff rice and serve hot with salad or kachumbari.",
    ],
  },
  {
    id: "mutura-1",
    title: "Mutura",
    description: "Grilled sausage, a popular street food in Kenya.",
    image: require("../assets/images/mutura.png.jpg"),
    tags: ["Kenyan", "Grill", "Meat"],
    prepTime: "25 mins",
    difficulty: "Easy",
    calories: "580",
    ingredients: [
      "500g minced beef",
      "200g beef liver",
      "Spices and salt",
      "Intestines for casing",
    ],
    instructions: [
      "Mix minced beef, liver and spices.",
      "Stuff into intestine casings.",
      "Grill over charcoal until cooked through.",
      "Serve hot with ugali or chapati.",
    ],
  },
  {
    id: "kmutura-1",
    title: "Kmutura",
    description: "Traditional spiced ground meat sausage.",
    image: require("../assets/images/kmutura.jpg"),
    tags: ["Kenyan", "Meat", "Spiced"],
    prepTime: "30 mins",
    difficulty: "Medium",
    calories: "600",
    ingredients: [
      "600g ground beef",
      "150g liver",
      "Onions, garlic",
      "Traditional spices",
    ],
    instructions: [
      "Finely chop liver and mix with ground beef.",
      "Add sautéed onions and garlic.",
      "Season with traditional spices.",
      "Form into patties and grill.",
    ],
  },
  {
    id: "nyama-1",
    title: "Nyama Choma",
    description: "Grilled meat, a Kenyan favorite often served with kachumbari.",
    image: require("../assets/images/nyam choma.png.jpg"),
    tags: ["Kenyan", "Grill", "Meat"],
    prepTime: "35 mins",
    difficulty: "Medium",
    calories: "650",
    ingredients: [
      "1 kg beef or goat pieces",
      "Salt",
      "Lemon (for serving)",
      "Charcoal for grilling",
    ],
    instructions: [
      "Season meat with salt and grill over hot coals until charred and cooked.",
      "Serve with sliced onions, tomatoes, and lemon (kachumbari).",
    ],
  },
  {
    id: "succotash-1",
    title: "Kenyan Succotash",
    description: "Mixed vegetables with corn and beans.",
    image: require("../assets/images/succotash.png.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "40 mins",
    difficulty: "Easy",
    calories: "320",
    ingredients: [
      "2 cups corn kernels",
      "2 cups beans",
      "1 onion, chopped",
      "2 tomatoes, chopped",
      "Salt and pepper",
    ],
    instructions: [
      "Cook corn and beans until tender.",
      "Sauté onions and tomatoes.",
      "Combine all ingredients and simmer.",
      "Season and serve hot.",
    ],
  },
  {
    id: "egg-dish-1",
    title: "Egg Delicacy",
    description: "Delicious traditional egg preparation.",
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
    tags: ["Kenyan", "Breakfast", "Protein"],
    prepTime: "20 mins",
    difficulty: "Easy",
    calories: "280",
    ingredients: [
      "6 eggs",
      "1 onion",
      "2 tomatoes",
      "Salt and pepper",
      "Oil for cooking",
    ],
    instructions: [
      "Sauté onions and tomatoes.",
      "Beat eggs and pour into the pan.",
      "Scramble until cooked through.",
      "Serve with bread or ugali.",
    ],
  },
  {
    id: "fried-meat-1",
    title: "Fried Meat with Rice",
    description: "Tender fried meat served with seasoned rice.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Meat", "Rice"],
    prepTime: "45 mins",
    difficulty: "Medium",
    calories: "620",
    ingredients: [
      "800g beef, cubed",
      "2 cups rice",
      "Spices and herbs",
      "Oil for frying",
    ],
    instructions: [
      "Fry meat until golden and cooked through.",
      "Cook rice separately with spices.",
      "Combine and serve hot.",
    ],
  },
  {
    id: "chapati-1",
    title: "Chapati",
    description: "Soft flatbread, a staple in Kenyan cuisine.",
    image: require("../assets/images/Chapati.jpg"),
    tags: ["Kenyan", "Bread", "Breakfast"],
    prepTime: "40 mins",
    difficulty: "Medium",
    calories: "280",
    ingredients: [
      "2 cups all-purpose flour",
      "1 tsp salt",
      "3/4 cup water",
      "2 tbsp oil",
      "Extra oil for cooking",
    ],
    instructions: [
      "Mix flour and salt, then add water gradually.",
      "Knead until soft dough forms.",
      "Divide into balls and let rest.",
      "Roll flat, brush with oil, and fold.",
      "Cook on hot griddle until light brown.",
    ],
  },
  {
    id: "beans-1",
    title: "Githeri",
    description: "Mixed maize and beans, a traditional Kenyan comfort food.",
    image: require("../assets/images/Githeri.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "60 mins",
    difficulty: "Easy",
    calories: "380",
    ingredients: [
      "2 cups dry maize",
      "2 cups dry beans",
      "1 onion, chopped",
      "2 tomatoes, chopped",
      "Salt and pepper",
    ],
    instructions: [
      "Boil beans and maize separately until tender.",
      "Sauté onions and tomatoes.",
      "Combine beans, maize, and vegetables.",
      "Simmer until flavors blend.",
      "Serve hot with butter or oil.",
    ],
  },
  {
    id: "irio-1",
    title: "Irio",
    description: "Mashed potatoes with corn and peas, a Kikuyu delicacy.",
    image: require("../assets/images/Mukimo.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "35 mins",
    difficulty: "Easy",
    calories: "320",
    ingredients: [
      "4 medium potatoes",
      "1 cup corn kernels",
      "1 cup green peas",
      "2 tbsp butter",
      "Salt and pepper",
    ],
    instructions: [
      "Boil potatoes until tender.",
      "Cook corn and peas separately.",
      "Mash potatoes with butter.",
      "Mix in corn and peas.",
      "Season and serve hot.",
    ],
  },
  {
    id: "kachumbari-1",
    title: "Kachumbari",
    description: "Fresh tomato and onion salad, perfect with nyama choma.",
    image: require("../assets/images/Kachumbari.jpg"),
    tags: ["Kenyan", "Salad", "Vegetarian"],
    prepTime: "15 mins",
    difficulty: "Easy",
    calories: "85",
    ingredients: [
      "4 large tomatoes, diced",
      "2 onions, finely chopped",
      "1 tbsp cilantro, chopped",
      "Salt and pepper",
      "Lemon juice",
    ],
    instructions: [
      "Dice tomatoes and chop onions.",
      "Mix tomatoes and onions in a bowl.",
      "Add cilantro, salt, and pepper.",
      "Drizzle with lemon juice.",
      "Mix well and serve immediately.",
    ],
  },
  {
    id: "samosa-1",
    title: "Samosa",
    description: "Crispy fried pastry with spiced filling, popular street snack.",
    image: require("../assets/images/Samosa.jpg"),
    tags: ["Kenyan", "Snack", "Meat"],
    prepTime: "50 mins",
    difficulty: "Medium",
    calories: "180",
    ingredients: [
      "2 cups flour",
      "1/2 cup water",
      "500g ground meat",
      "2 onions, chopped",
      "2 tsp cumin",
      "Oil for frying",
    ],
    instructions: [
      "Make pastry dough and let rest.",
      "Fry onions and brown meat with spices.",
      "Roll out dough and cut triangles.",
      "Fill with meat mixture and seal.",
      "Deep fry until golden brown.",
    ],
  },
  {
    id: "mandazi-1",
    title: "Mandazi",
    description: "Deep-fried dough balls, a popular Kenyan breakfast treat.",
    image: require("../assets/images/Mandazi.jpg"),
    tags: ["Kenyan", "Breakfast", "Snack"],
    prepTime: "30 mins",
    difficulty: "Easy",
    calories: "220",
    ingredients: [
      "2 cups flour",
      "1/2 tsp salt",
      "1/2 tsp cardamom",
      "3/4 cup milk",
      "2 tbsp sugar",
      "Oil for frying",
    ],
    instructions: [
      "Mix flour, salt, sugar, and cardamom.",
      "Add milk and knead into dough.",
      "Let dough rest for 15 minutes.",
      "Roll flat and cut into shapes.",
      "Deep fry until golden brown.",
    ],
  },
  {
    id: "matoke-1",
    title: "Matoke",
    description: "Steamed green bananas in tomato sauce, a staple West African dish.",
    image: require("../assets/images/Mukimo.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "45 mins",
    difficulty: "Medium",
    calories: "310",
    ingredients: [
      "8 green bananas",
      "3 tomatoes, chopped",
      "2 onions, chopped",
      "2 tbsp oil",
      "1 tsp cumin",
      "Salt and pepper",
    ],
    instructions: [
      "Peel green bananas and cut into chunks.",
      "Sauté onions until soft.",
      "Add tomatoes and spices, simmer.",
      "Add banana chunks and cover.",
      "Steam for 20 minutes until tender.",
    ],
  },
  {
    id: "sukuma-1",
    title: "Sukuma Wiki Stir-fry",
    description: "Sautéed collard greens with tomatoes and onions.",
    image: require("../assets/images/Ugali & Sukuma Wiki.png"),
    tags: ["Kenyan", "Vegetarian", "Healthy"],
    prepTime: "20 mins",
    difficulty: "Easy",
    calories: "95",
    ingredients: [
      "1 large bunch sukuma wiki",
      "2 tomatoes, chopped",
      "1 onion, sliced",
      "2 tbsp oil",
      "Salt and pepper",
      "Garlic",
    ],
    instructions: [
      "Chop sukuma wiki into bite-sized pieces.",
      "Heat oil and sauté onions and garlic.",
      "Add tomatoes and cook for 2 minutes.",
      "Add sukuma wiki and stir-fry.",
      "Season and serve hot.",
    ],
  },
  {
    id: "beef-stew-1",
    title: "Kenyan Beef Stew",
    description: "Tender beef in rich tomato and onion broth.",
    image: require("../assets/images/beef stew with chopped potatoes.jpg"),
    tags: ["Kenyan", "Meat", "Dinner"],
    prepTime: "90 mins",
    difficulty: "Medium",
    calories: "480",
    ingredients: [
      "800g beef chunks",
      "4 tomatoes, chopped",
      "3 onions, sliced",
      "3 potatoes, diced",
      "2 carrots, diced",
      "4 cups beef broth",
      "2 tbsp oil",
    ],
    instructions: [
      "Brown beef in oil on high heat.",
      "Add onions and tomatoes, simmer.",
      "Add broth and bring to boil.",
      "Add potatoes and carrots.",
      "Simmer for 45 minutes until tender.",
    ],
  },
  {
    id: "ugali-nyama-1",
    title: "Ugali with Nyama",
    description: "Maize porridge served with grilled meat.",
    image: require("../assets/images/Ugali Nyama.jpg"),
    tags: ["Kenyan", "Meat", "Dinner"],
    prepTime: "55 mins",
    difficulty: "Medium",
    calories: "720",
    ingredients: [
      "2 cups maize flour",
      "500g beef",
      "4 cups water",
      "Salt",
      "Oil for grilling",
    ],
    instructions: [
      "Boil water and add salt.",
      "Gradually add maize flour stirring constantly.",
      "Cook until solid, remove from heat.",
      "Grill seasoned beef until cooked.",
      "Serve ugali hot with meat.",
    ],
  },
  {
    id: "githeri-2",
    title: "Githeri with Vegetables",
    description: "Maize and beans with carrots and peas.",
    image: require("../assets/images/succotash.png.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "65 mins",
    difficulty: "Easy",
    calories: "360",
    ingredients: [
      "2 cups maize",
      "2 cups beans",
      "2 carrots, diced",
      "1 cup peas",
      "1 onion, chopped",
      "Salt and pepper",
    ],
    instructions: [
      "Boil maize and beans separately until tender.",
      "Combine cooked maize and beans.",
      "Add carrots and peas, simmer.",
      "Season with salt and pepper.",
      "Serve hot as a main or side dish.",
    ],
  },
  {
    id: "beans-stew-1",
    title: "Beans Stew",
    description: "Slow-cooked beans with tomatoes and spices.",
    image: require("../assets/images/Beans.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "75 mins",
    difficulty: "Easy",
    calories: "240",
    ingredients: [
      "2 cups dried beans",
      "3 tomatoes, chopped",
      "2 onions, sliced",
      "3 tbsp oil",
      "2 tsp cumin",
      "Salt and pepper",
    ],
    instructions: [
      "Soak and boil beans until half-cooked.",
      "Sauté onions in oil.",
      "Add tomatoes and cook briefly.",
      "Add beans and simmer until tender.",
      "Season and serve hot.",
    ],
  },
  {
    id: "fish-1",
    title: "Grilled Fish",
    description: "Fresh fish grilled with lemon and herbs.",
    image: require("../assets/images/Grilled Fish.jpg"),
    tags: ["Kenyan", "Fish", "Dinner"],
    prepTime: "30 mins",
    difficulty: "Medium",
    calories: "320",
    ingredients: [
      "2 whole fish (500g each)",
      "2 lemons",
      "Fresh herbs",
      "Salt and pepper",
      "Oil for grilling",
    ],
    instructions: [
      "Clean and scale the fish.",
      "Season inside and out with salt and pepper.",
      "Stuff with lemon slices and herbs.",
      "Grill over charcoal for 15-20 minutes.",
      "Serve hot with kachumbari.",
    ],
  },
  {
    id: "pumpkin-1",
    title: "Roasted Pumpkin",
    description: "Caramelized pumpkin chunks seasoned with spices.",
    image: require("../assets/images/Roasted Pumpkin.jpg"),
    tags: ["Kenyan", "Vegetarian", "Side"],
    prepTime: "40 mins",
    difficulty: "Easy",
    calories: "120",
    ingredients: [
      "1 small pumpkin",
      "2 tbsp oil",
      "1 tsp cumin",
      "1 tsp paprika",
      "Salt and pepper",
    ],
    instructions: [
      "Peel and cube pumpkin.",
      "Toss with oil and spices.",
      "Spread on baking sheet.",
      "Roast at 200°C for 30 minutes.",
      "Serve hot as a side dish.",
    ],
  },
];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { recipes = [], addRecipe } = useContext(RecipeContext) || {};
  const { logout } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allRecipes, setAllRecipes] = useState([]);

  // Fetch recipes from Firestore
  const fetchRecipesFromFirestore = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, "recipes"));
      const querySnapshot = await getDocs(q);
      const firestoreRecipes = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // ✅ Resolve image safely — never use raw string as asset path
          image: resolveImage({ ...data, id: doc.id }),
        };
      });
      setAllRecipes(firestoreRecipes);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      setLoading(false);
    }
  };

  // Load recipes on screen focus
  useFocusEffect(
    useCallback(() => {
      fetchRecipesFromFirestore();
    }, [])
  );

  // Filter recipes whenever searchQuery, category, or recipes change
  useEffect(() => {
    setLoading(true);

    // Combine default recipes with Firestore recipes and context recipes
    let data = [
      ...defaultKenyanRecipes,
      ...allRecipes,
      ...(Array.isArray(recipes) ? recipes : []),
    ];

    // Remove duplicates by ID
    const uniqueRecipes = Array.from(
      new Map(data.map((item) => [item.id, item])).values()
    );

    // Filter by category
    if (activeCategory && activeCategory !== "All") {
      data = uniqueRecipes.filter(
        (item) =>
          Array.isArray(item.tags) &&
          item.tags.some(
            (tag) =>
              String(tag).toLowerCase() === activeCategory.toLowerCase()
          )
      );
    } else {
      data = uniqueRecipes;
    }

    // Filter by search query
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      data = data.filter(
        (item) =>
          (item.title && item.title.toLowerCase().includes(q)) ||
          (Array.isArray(item.tags) &&
            item.tags.some((tag) => String(tag).toLowerCase().includes(q))) ||
          (Array.isArray(item.ingredients) &&
            item.ingredients.some((ing) =>
              String(ing).toLowerCase().includes(q)
            ))
      );
    }

    setFiltered(data);
    setLoading(false);
  }, [searchQuery, activeCategory, allRecipes, recipes]);

  const openDetail = (recipe) => {
    navigation.navigate("Details", { recipe });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchRecipesFromFirestore();
    } catch (error) {
      console.error("Failed to refresh recipes:", error);
    }
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      return () => {};
    }, [])
  );

  const renderCategory = (cat) => {
    const isActive = activeCategory === cat;
    return (
      <TouchableOpacity
        key={cat}
        onPress={() => setActiveCategory(cat)}
        activeOpacity={0.8}
        style={[styles.categoryButton, isActive && styles.categoryActive]}
      >
        <Text
          style={[
            styles.categoryText,
            isActive && styles.categoryTextActive,
          ]}
        >
          {cat}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderRecipeItem = ({ item, index }) => (
    <RecipeCard
      recipe={item}
      onPress={() => openDetail(item)}
      index={index}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>
        {searchQuery || activeCategory !== "All"
          ? "No matching recipes"
          : "No recipes yet"}
      </Text>
      <Text style={styles.emptyText}>
        {searchQuery || activeCategory !== "All"
          ? "Try a different search or category"
          : "Add your first recipe using the + button!"}
      </Text>
      {(searchQuery || activeCategory !== "All") && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            setSearchQuery("");
            setActiveCategory("All");
          }}
        >
          <Text style={styles.clearButtonText}>Clear Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F7FB" />

      {/* Header */}
      <View style={styles.headerWrapper}>
        <TouchableOpacity
          onPress={async () => {
            try {
              await logout();
              navigation.reset({
                index: 0,
                routes: [{ name: "Welcome" }],
              });
            } catch (error) {
              Alert.alert("Error", "Failed to sign out");
            }
          }}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerLeft}>
          <Text style={styles.header}>
            Chef<Text style={styles.headerHighlight}>Genius</Text>
          </Text>
          <Text style={styles.subHeader}>Discover Kenyan favorites</Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("AddTab")}
          activeOpacity={0.7}
        >
          <Text style={styles.addButtonText}>＋</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <TextInput
          placeholder="Search recipes, ingredients, tags..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.search}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categories}
        contentContainerStyle={styles.categoriesContent}
      >
        {Array.isArray(CATEGORIES) && CATEGORIES.map(renderCategory)}
      </ScrollView>

      {/* Recipe List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>Finding recipes...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) =>
            item?.id ? String(item.id) : Math.random().toString()
          }
          renderItem={renderRecipeItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            filtered.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#2563EB"]}
              tintColor="#2563EB"
            />
          }
          ListEmptyComponent={renderEmptyState}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F7F7FB",
  },
  headerWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#F7F7FB",
  },
  headerLeft: {
    flex: 1,
  },
  header: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
  },
  headerHighlight: {
    color: "#2563EB",
  },
  subHeader: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  backButtonText: {
    fontSize: 28,
    color: "#2563EB",
    fontWeight: "bold",
  },
  addButton: {
    width: 44,
    height: 44,
    backgroundColor: "#2563EB",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    fontSize: 26,
    color: "#FFFFFF",
    lineHeight: 30,
  },
  searchWrap: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  search: {
    height: 48,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    fontSize: 16,
    color: "#111827",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categories: {
    height: 56,
    marginBottom: 16,
    marginTop: 0,
    backgroundColor: "#F7F7FB",
    paddingVertical: 8,
    flexGrow: 0,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  categoryButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginRight: 10,
    marginBottom: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  categoryText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 16,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#6B7280",
    fontSize: 14,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  clearButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  clearButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});