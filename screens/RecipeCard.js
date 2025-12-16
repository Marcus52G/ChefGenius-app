// screens/RecipeCard.js
import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";

export default function RecipeCard({ recipe, onPress }) {
  // Determine the image source
  const getImageSource = () => {
    if (!recipe.image) {
      // If no image, use placeholder
      return { uri: `https://picsum.photos/seed/${recipe.id}/400/300` };
    }
    
    // Check if image is a number (local require) or string (URI)
    if (typeof recipe.image === 'number') {
      // Local image from require()
      return recipe.image;
    } else if (typeof recipe.image === 'string') {
      // Remote image URI
      return { uri: recipe.image };
    } else if (recipe.image.uri) {
      // Already an object with uri property
      return recipe.image;
    }
    
    // Fallback
    return { uri: `https://picsum.photos/seed/${recipe.id}/400/300` };
  };

  const imageSource = getImageSource();

  return (
    <TouchableOpacity style={styles.tile} onPress={() => onPress(recipe)} activeOpacity={0.85}>
      <View style={styles.imageWrap}>
        <Image 
          source={imageSource} 
          style={styles.image}
          resizeMode="cover"
        />
        {recipe.difficulty ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{recipe.difficulty}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>

        <Text style={styles.meta} numberOfLines={1}>
          {recipe.prepTime} • {recipe.calories} kcal
        </Text>

        <View style={styles.footer}>
          <Text style={styles.tagText}>{(recipe.tags && recipe.tags[0]) || "Kenyan"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ... keep your existing styles ...

const styles = StyleSheet.create({
  tile: {
    backgroundColor: "#fff",
    width: "48%",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    // shadow (iOS)
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    // elevation (Android)
    elevation: 3,
  },
  imageWrap: {
    width: "100%",
    height: 110,
    backgroundColor: "#f3f4f6",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  body: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    color: "#6B7280",
  },
  footer: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  tagText: {
    fontSize: 11,
    color: "#2563EB",
    fontWeight: "700",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
});
