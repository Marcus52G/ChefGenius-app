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
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { collection, query as firestoreQuery, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { RecipeContext } from "../context/RecipeContext";
import { CATEGORIES } from "../constants";
import RecipeCard from "./RecipeCard";

// Default Kenyan recipes to ensure Home shows more food types
const defaultKenyanRecipes = [
  {
    id: "ugali-1",
    title: "Ugali & Sukuma Wiki",
    description: "Maize porridge served with sautéed collard greens.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/succotash.png.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/succotash.png.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    id: "peas-1",
    title: "Kienyeji Peas",
    description: "Traditional Kenyan peas and corn mixed with spices.",
    image: require("../assets/images/succotash.png.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "40 mins",
    difficulty: "Easy",
    calories: "280",
    ingredients: [
      "2 cups green peas",
      "2 cups corn kernels",
      "1 onion, chopped",
      "2 tbsp oil",
      "1 tsp cumin",
      "Salt and pepper",
    ],
    instructions: [
      "Boil peas and corn together until tender.",
      "Heat oil and sauté onions.",
      "Add cooked peas and corn.",
      "Season with cumin, salt, and pepper.",
      "Stir well and serve hot.",
    ],
  },
  {
    id: "ugali-nyama-1",
    title: "Ugali with Nyama",
    description: "Maize porridge served with grilled meat.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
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
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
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
    id: "naan-1",
    title: "Naan Bread",
    description: "Soft Indian-inspired flatbread popular in Kenya.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Bread", "Snack"],
    prepTime: "35 mins",
    difficulty: "Medium",
    calories: "310",
    ingredients: [
      "2 cups flour",
      "1/2 cup yogurt",
      "1 tsp baking soda",
      "1 tsp salt",
      "2 tbsp oil",
      "Garlic and butter",
    ],
    instructions: [
      "Mix flour, salt, and baking soda.",
      "Add yogurt and oil, knead dough.",
      "Let rise for 20 minutes.",
      "Heat griddle and cook naan.",
      "Brush with garlic butter before serving.",
    ],
  },
  {
    id: "pumpkin-1",
    title: "Roasted Pumpkin",
    description: "Caramelized pumpkin chunks seasoned with spices.",
    image: require("../assets/images/succotash.png.jpg"),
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
  {
    id: "tilapia-fry-1",
    title: "Tilapia Fry",
    description: "Whole tilapia deep-fried until crispy, served with ugali.",
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
    tags: ["Kenyan", "Fish", "Dinner"],
    prepTime: "25 mins",
    difficulty: "Medium",
    calories: "380",
    ingredients: [
      "2 whole tilapia fish (400g each)",
      "2 tbsp flour",
      "1 tsp salt",
      "1/2 tsp cayenne pepper",
      "Oil for deep frying",
    ],
    instructions: [
      "Clean and gut the tilapia thoroughly.",
      "Mix flour with salt and cayenne pepper.",
      "Coat fish evenly with seasoned flour.",
      "Heat oil and deep fry until golden brown.",
      "Serve hot with ugali and kachumbari.",
    ],
  },
  {
    id: "vegetable-curry-1",
    title: "Kenyan Vegetable Curry",
    description: "Mixed vegetables simmered in curry spices and coconut milk.",
    image: require("../assets/images/succotash.png.jpg"),
    tags: ["Kenyan", "Vegetarian", "Curry"],
    prepTime: "45 mins",
    difficulty: "Medium",
    calories: "280",
    ingredients: [
      "2 cups mixed vegetables (carrots, peas, beans)",
      "1 onion, chopped",
      "2 tomatoes, chopped",
      "1 cup coconut milk",
      "2 tbsp curry powder",
      "2 tbsp oil",
      "Salt and pepper",
    ],
    instructions: [
      "Heat oil and sauté onions until soft.",
      "Add curry powder and cook for 1 minute.",
      "Add tomatoes and simmer briefly.",
      "Add mixed vegetables and coconut milk.",
      "Simmer for 25 minutes until vegetables are tender.",
    ],
  },
  {
    id: "sweet-potato-mash-1",
    title: "Sweet Potato Mash (Ngwaci)",
    description: "Mashed sweet potatoes, often served as a side dish.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Vegetarian", "Side"],
    prepTime: "30 mins",
    difficulty: "Easy",
    calories: "180",
    ingredients: [
      "1.5 kg sweet potatoes",
      "2 tbsp butter",
      "1/4 cup milk",
      "Salt and pepper to taste",
      "Cinnamon (optional)",
    ],
    instructions: [
      "Peel and cube sweet potatoes.",
      "Boil in salted water until very tender.",
      "Drain well and mash with butter.",
      "Add milk gradually while mashing.",
      "Season with salt, pepper, and optional cinnamon.",
    ],
  },
  {
    id: "goat-stew-1",
    title: "Kenyan Goat Stew",
    description: "Slow-cooked goat meat with potatoes and carrots.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Meat", "Dinner"],
    prepTime: "120 mins",
    difficulty: "Medium",
    calories: "520",
    ingredients: [
      "1 kg goat meat, cubed",
      "3 potatoes, diced",
      "3 carrots, diced",
      "2 onions, sliced",
      "4 tomatoes, chopped",
      "4 cups beef broth",
      "3 tbsp oil",
      "Salt and pepper",
    ],
    instructions: [
      "Heat oil and brown goat meat on all sides.",
      "Remove meat and sauté onions.",
      "Add tomatoes and cook for 2 minutes.",
      "Return meat, add broth and spices.",
      "Simmer for 45 minutes, then add potatoes and carrots.",
      "Continue simmering for 30 minutes until tender.",
    ],
  },
  {
    id: "chai-1",
    title: "Kenyan Tea (Chai ya Tangawizi)",
    description: "Black tea brewed with milk, sugar, and ginger.",
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
    tags: ["Kenyan", "Beverage", "Breakfast"],
    prepTime: "10 mins",
    difficulty: "Easy",
    calories: "65",
    ingredients: [
      "2 cups water",
      "2 black tea bags",
      "1 cup milk",
      "2 tbsp sugar",
      "1 tbsp fresh ginger, sliced",
      "1 cinnamon stick",
    ],
    instructions: [
      "Boil water with ginger and cinnamon stick.",
      "Add tea bags and steep for 3 minutes.",
      "Add milk and sugar to taste.",
      "Strain into cups.",
      "Serve hot immediately.",
    ],
  },
  {
    id: "kaimati-1",
    title: "Kenyan Doughnuts (Kaimati)",
    description: "Sweet dumplings coated in syrup, popular at the coast.",
    image: require("../assets/images/view-delicious-egg-dish.jpg"),
    tags: ["Kenyan", "Dessert", "Snack"],
    prepTime: "35 mins",
    difficulty: "Medium",
    calories: "240",
    ingredients: [
      "2 cups flour",
      "1 tsp baking powder",
      "1/2 cup water",
      "2 tbsp sugar",
      "Oil for frying",
      "1 cup sugar for syrup",
      "1/2 cup water for syrup",
    ],
    instructions: [
      "Mix flour, baking powder, and sugar.",
      "Add water and knead until smooth.",
      "Let rest for 15 minutes.",
      "Drop spoonfuls into hot oil and fry until golden.",
      "Prepare syrup by boiling sugar and water.",
      "Coat fried dumplings in hot syrup.",
    ],
  },
  {
    id: "coconut-rice-1",
    title: "Kenyan Coconut Rice",
    description: "Rice cooked with coconut milk, often paired with fish curry.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Rice", "Dinner"],
    prepTime: "40 mins",
    difficulty: "Easy",
    calories: "380",
    ingredients: [
      "2 cups basmati rice",
      "1 can (400ml) coconut milk",
      "2 cups water",
      "1 onion, sliced",
      "2 cloves garlic, minced",
      "2 tbsp oil",
      "Salt and pepper",
    ],
    instructions: [
      "Heat oil and sauté onions and garlic.",
      "Add rice and stir for 1 minute.",
      "Pour in coconut milk and water.",
      "Bring to boil, then reduce heat.",
      "Cover and simmer for 20 minutes until rice is tender.",
    ],
  },
  {
    id: "spinach-stew-1",
    title: "Kenyan Spinach Stew",
    description: "Spinach sautéed with onions, tomatoes, and spices.",
    image: require("../assets/images/succotash.png.jpg"),
    tags: ["Kenyan", "Vegetarian", "Healthy"],
    prepTime: "25 mins",
    difficulty: "Easy",
    calories: "130",
    ingredients: [
      "500g fresh spinach",
      "2 onions, chopped",
      "3 tomatoes, chopped",
      "3 tbsp oil",
      "2 cloves garlic, minced",
      "Salt and pepper",
      "Chili pepper (optional)",
    ],
    instructions: [
      "Heat oil and sauté onions and garlic.",
      "Add tomatoes and cook for 2 minutes.",
      "Add spinach and stir well.",
      "Cook until spinach is wilted (5-7 minutes).",
      "Season with salt, pepper, and optional chili.",
    ],
  },
  {
    id: "lentil-soup-1",
    title: "Kenyan Lentil Soup",
    description: "Comforting soup made with lentils, garlic, and ginger.",
    image: require("../assets/images/side-view-pilaf-with-stewed-beef-meat-plate.jpg"),
    tags: ["Kenyan", "Vegetarian", "Soup"],
    prepTime: "45 mins",
    difficulty: "Easy",
    calories: "240",
    ingredients: [
      "2 cups red lentils",
      "1 onion, chopped",
      "3 cloves garlic, minced",
      "1 tbsp fresh ginger, minced",
      "2 tomatoes, chopped",
      "6 cups vegetable broth",
      "2 tbsp oil",
      "Salt and pepper",
    ],
    instructions: [
      "Heat oil and sauté onions, garlic, and ginger.",
      "Add tomatoes and cook for 2 minutes.",
      "Add lentils and vegetable broth.",
      "Bring to boil, then simmer for 25-30 minutes.",
      "Lentils should be soft and creamy.",
      "Season with salt and pepper.",
    ],
  },
  {
    id: "goat-pilau-1",
    title: "Kenyan Goat Pilau",
    description: "A festive version of pilau made with tender goat meat.",
    image: require("../assets/images/pilau.png.jpg"),
    tags: ["Kenyan", "Meat", "Festive"],
    prepTime: "100 mins",
    difficulty: "Medium",
    calories: "620",
    ingredients: [
      "800g goat meat, cubed",
      "2 cups basmati rice",
      "2 onions, sliced",
      "4 cloves garlic, minced",
      "3 tbsp pilau masala",
      "3 cups beef broth",
      "2 tbsp oil",
      "Salt and pepper",
    ],
    instructions: [
      "Heat oil and brown goat meat.",
      "Add onions and garlic, cook until soft.",
      "Stir in pilau masala and cook for 1 minute.",
      "Add rice and toast for 2 minutes.",
      "Pour in broth, bring to boil.",
      "Reduce heat, cover, and simmer for 40 minutes.",
      "Fluff with fork and serve.",
    ],
  },
  {
    id: "mbaazi-nazi-1",
    title: "Mbaazi wa Nazi",
    description: "Pigeon peas simmered in coconut milk, a Swahili coastal favorite with rich, creamy flavors.",
    image: "https://picsum.photos/seed/mbaazi-nazi/800/600",
    tags: ["Kenyan", "Vegetarian", "Coastal"],
    prepTime: "50 mins",
    difficulty: "Medium",
    calories: "320",
    ingredients: [
      "2 cups pigeon peas (dried or canned)",
      "1 can coconut milk (400ml)",
      "1 large onion, diced",
      "3 cloves garlic, minced",
      "2 tbsp tomato paste",
      "3 tbsp oil",
      "1 tsp turmeric powder",
      "Salt and pepper to taste",
      "2 cups vegetable broth",
      "1 tsp cumin",
    ],
    instructions: [
      "Heat oil and sauté onions and garlic until fragrant.",
      "Stir in tomato paste and cook for 1 minute.",
      "Add pigeon peas and broth, bring to boil.",
      "Add turmeric, cumin, salt, and pepper.",
      "Reduce heat and simmer for 30 minutes until peas are tender.",
      "Pour in coconut milk and stir well.",
      "Simmer for another 10 minutes until creamy.",
      "Serve hot with rice or chapati.",
    ],
  },
  {
    id: "samaki-kupaka-1",
    title: "Samaki wa Kupaka",
    description: "Grilled fish coated in a rich coconut sauce with aromatic spices, a Swahili specialty.",
    image: require("../assets/images/samaki-1.jpg"),
    tags: ["Kenyan", "Fish", "Coastal"],
    prepTime: "40 mins",
    difficulty: "Medium",
    calories: "350",
    ingredients: [
      "2 large fish fillets (tilapia or snapper)",
      "1 can coconut milk (400ml)",
      "1 large onion, sliced",
      "4 cloves garlic, minced",
      "2 tbsp ginger, grated",
      "3 tbsp oil",
      "2 tsp turmeric",
      "1 tsp cumin",
      "2 bay leaves",
      "Salt and pepper to taste",
      "2 tbsp lemon juice",
      "Fresh cilantro for garnish",
    ],
    instructions: [
      "Season fish fillets with salt, pepper, and lemon juice.",
      "Heat oil in a large pan and grill fish until cooked through.",
      "Remove fish and set aside.",
      "In the same pan, sauté onions, garlic, and ginger.",
      "Add turmeric, cumin, and bay leaves, cook for 1 minute.",
      "Pour in coconut milk and simmer for 10 minutes.",
      "Return fish to the pan and gently coat with sauce.",
      "Simmer for 5 minutes and garnish with cilantro.",
      "Serve with rice or coconut rice.",
    ],
  },
  {
    id: "mukimo-1",
    title: "Mukimo",
    description: "Kikuyu comfort food made with mashed potatoes, maize, and leafy greens cooked together.",
    image: require("../assets/images/kmutura.jpg"),
    tags: ["Kenyan", "Vegetarian", "Comfort"],
    prepTime: "45 mins",
    difficulty: "Easy",
    calories: "300",
    ingredients: [
      "6 medium potatoes, peeled and cubed",
      "2 cups fresh maize kernels (or frozen)",
      "3 cups collard greens (or kale), chopped",
      "1 large onion, diced",
      "3 cloves garlic, minced",
      "4 tbsp butter or oil",
      "1 cup vegetable broth",
      "Salt and pepper to taste",
      "1 tsp cumin",
    ],
    instructions: [
      "Boil potatoes and maize together until soft, about 20 minutes.",
      "In another pan, sauté onions and garlic in butter.",
      "Add collard greens and cook until wilted.",
      "Drain potatoes and maize, then mash them.",
      "Mix mashed vegetables with the greens mixture.",
      "Add broth, cumin, salt, and pepper.",
      "Stir well until combined and creamy.",
      "Serve hot as a main dish.",
    ],
  },
  {
    id: "ndengu-stew-1",
    title: "Ndengu Stew",
    description: "Hearty green gram (mung bean) stew, protein-rich and filling, a staple comfort food.",
    image: require("../assets/images/welcome.png"),
    tags: ["Kenyan", "Vegetarian", "Protein"],
    prepTime: "50 mins",
    difficulty: "Easy",
    calories: "280",
    ingredients: [
      "2 cups green gram (mung beans), soaked",
      "1 large onion, diced",
      "4 cloves garlic, minced",
      "3 medium tomatoes, chopped",
      "3 tbsp oil",
      "1 tbsp tomato paste",
      "4 cups vegetable broth",
      "1 tsp turmeric",
      "1 tsp cumin",
      "Salt and pepper to taste",
      "1 bay leaf",
      "2 carrots, diced",
    ],
    instructions: [
      "Heat oil and sauté onions and garlic.",
      "Add tomato paste and cook for 1 minute.",
      "Add soaked green grams and stir well.",
      "Pour in broth and add bay leaf.",
      "Bring to boil, then reduce heat and simmer for 30 minutes.",
      "Add carrots, turmeric, and cumin.",
      "Simmer for another 15 minutes until beans are tender.",
      "Season with salt and pepper to taste.",
      "Serve hot with ugali or rice.",
    ],
  },
  {
    id: "chicken-curry-1",
    title: "Kenyan Chicken Curry",
    description: "Spiced chicken cooked in a rich tomato and coconut milk sauce with aromatic spices.",
    image: require("../assets/images/welcome.png"),
    tags: ["Kenyan", "Meat", "Curry"],
    prepTime: "55 mins",
    difficulty: "Medium",
    calories: "450",
    ingredients: [
      "1.5 kg chicken, cut into pieces",
      "1 can coconut milk (400ml)",
      "3 large onions, diced",
      "5 cloves garlic, minced",
      "3 tbsp ginger, grated",
      "4 large tomatoes, chopped",
      "4 tbsp oil",
      "3 tbsp tomato paste",
      "2 tsp curry powder",
      "1 tsp turmeric",
      "1 tsp coriander",
      "Salt and pepper to taste",
      "2 bay leaves",
      "1 cup chicken broth",
    ],
    instructions: [
      "Heat oil and brown chicken pieces on all sides.",
      "Remove chicken and set aside.",
      "Sauté onions and garlic until golden.",
      "Add ginger and tomato paste, cook for 1 minute.",
      "Stir in curry powder, turmeric, and coriander.",
      "Add chopped tomatoes and cook for 5 minutes.",
      "Return chicken to pan.",
      "Pour in broth and coconut milk, add bay leaves.",
      "Bring to boil, reduce heat, and simmer for 35 minutes until chicken is tender.",
      "Season with salt and pepper.",
      "Serve with rice, chapati, or ugali.",
    ],
  },
];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { recipes = [], addRecipe } = useContext(RecipeContext) || {};
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allRecipes, setAllRecipes] = useState([]);

  // Fetch recipes from Firestore
  const fetchRecipesFromFirestore = async () => {
    try {
      setLoading(true);
      const q = firestoreQuery(collection(db, "recipes"));
      const querySnapshot = await getDocs(q);
      const firestoreRecipes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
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

  // Filter recipes whenever query, category, or recipes change
  useEffect(() => {
    setLoading(true);
    
    // Combine default recipes with Firestore recipes and context recipes
    let data = [
      ...defaultKenyanRecipes,
      ...allRecipes,
      ...(Array.isArray(recipes) ? recipes : [])
    ];
    
    // Remove duplicates by ID
    const uniqueRecipes = Array.from(
      new Map(data.map(item => [item.id, item])).values()
    );
    
    // Filter by category
    if (activeCategory && activeCategory !== "All") {
      data = uniqueRecipes.filter((item) =>
        Array.isArray(item.tags) &&
        item.tags.some((tag) => 
          String(tag).toLowerCase() === activeCategory.toLowerCase()
        )
      );
    } else {
      data = uniqueRecipes;
    }
    
    // Filter by search query
    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      data = data.filter(
        (item) =>
          (item.title && item.title.toLowerCase().includes(q)) ||
          (Array.isArray(item.tags) && 
            item.tags.some((tag) => String(tag).toLowerCase().includes(q))) ||
          (Array.isArray(item.ingredients) &&
            item.ingredients.some((ing) => String(ing).toLowerCase().includes(q)))
      );
    }
    
    setFiltered(data);
    setLoading(false);
  }, [query, activeCategory, allRecipes, recipes]);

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

  // Clear search when screen is focused (optional)
  useFocusEffect(
    useCallback(() => {
      // Optionally clear search when coming back to home
      // setQuery("");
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
        style={[
          styles.categoryButton,
          isActive && styles.categoryActive,
        ]}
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
        {query || activeCategory !== "All" ? "No matching recipes" : "No recipes yet"}
      </Text>
      <Text style={styles.emptyText}>
        {query || activeCategory !== "All" 
          ? "Try a different search or category" 
          : "Add your first recipe using the + button!"}
      </Text>
      {(query || activeCategory !== "All") && (
        <TouchableOpacity 
          style={styles.clearButton}
          onPress={() => {
            setQuery("");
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
      
      {/* Header with Back Button */}
      <View style={styles.headerWrapper}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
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
          value={query}
          onChangeText={setQuery}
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
          keyExtractor={(item) => item?.id ? String(item.id) : Math.random().toString()}
          renderItem={renderRecipeItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            filtered.length === 0 && styles.emptyListContent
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
    backgroundColor: "#F7F7FB" 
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
    color: "#111827" 
  },
  headerHighlight: { 
    color: "#2563EB" 
  },
  subHeader: { 
    fontSize: 12, 
    color: "#6B7280", 
    marginTop: 2 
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
    fontWeight: "bold" 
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
    lineHeight: 30 
  },
  searchWrap: { 
    paddingHorizontal: 20, 
    marginBottom: 12 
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
    borderColor: "#2563EB" 
  },
  categoryText: { 
    color: "#374151", 
    fontSize: 13, 
    fontWeight: "500" 
  },
  categoryTextActive: { 
    color: "#FFFFFF", 
    fontWeight: "600" 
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