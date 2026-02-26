// screens/RecipePreview.js
import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { resolveImage } from '../utils/imageResolver';

export default function RecipePreview() {
  const navigation = useNavigation();
  const route = useRoute();
  const { recipe } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={resolveImage(recipe)} style={styles.image} />
      <Text style={styles.title}>{recipe.title}</Text>
      <Text style={styles.meta}>
        {recipe.prepTime} • {recipe.difficulty} • {recipe.calories} kcal
      </Text>

      <Text style={styles.sectionHeader}>Ingredients</Text>
      {recipe.ingredients.map((ing, idx) => (
        <Text key={idx} style={styles.text}>• {ing}</Text>
      ))}

      <Text style={styles.sectionHeader}>Instructions</Text>
      {recipe.instructions.map((step, idx) => (
        <Text key={idx} style={styles.text}>{idx + 1}. {step}</Text>
      ))}

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Home")}>
        <Text style={styles.buttonText}>Done</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
    textAlign: "center",
  },
  meta: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 20,
    textAlign: "center",
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 8,
    color: "#111827",
  },
  text: {
    fontSize: 14,
    color: "#374151",
    marginBottom: 4,
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
