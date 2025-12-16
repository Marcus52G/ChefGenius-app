// screens/EditRecipeScreen.js
import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { RecipeContext } from "../context/RecipeContext";
import { AuthContext } from "../context/AuthContext";
import { useNavigation, useRoute } from "@react-navigation/native";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { uploadImageToStorage } from "../utils/imageUpload";

export default function EditRecipeScreen() {
  const { updateRecipe } = useContext(RecipeContext);
  const { currentUser } = useContext(AuthContext);
  const navigation = useNavigation();
  const route = useRoute();

  const recipe = route.params?.recipe;

  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [calories, setCalories] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (recipe) {
      setTitle(recipe.title || "");
      setIngredients((recipe.ingredients || []).join(", "));
      setInstructions((recipe.instructions || []).join("\n"));
      setPrepTime(recipe.prepTime || "");
      setDifficulty(recipe.difficulty || "");
      setCalories(recipe.calories?.toString().replace(" kcal", "") || "");
      setImageUri(recipe.image || null);
    }
  }, [recipe]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!title || !ingredients || !instructions) {
      Alert.alert("Missing Fields", "Please fill in all required fields");
      return;
    }

    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to edit a recipe");
      return;
    }

    if (!recipe) {
      Alert.alert("Error", "Recipe not found");
      return;
    }

    setSaving(true);

    try {
      let imageURL = imageUri;

      // Upload new image if it was changed and is a local URI
      if (imageUri && (imageUri.startsWith("file://") || imageUri.includes("file:"))) {
        imageURL = await uploadImageToStorage(imageUri, currentUser.uid);
      }

      // Create updated recipe object
      const updatedRecipe = {
        title,
        image: imageURL,
        prepTime: prepTime || "Not specified",
        difficulty: difficulty || "Not specified",
        calories: calories ? parseInt(calories) : 0,
        ingredients: ingredients.split(",").map((i) => i.trim()).filter(i => i),
        instructions: instructions.split("\n").map((s) => s.trim()).filter(s => s),
        updatedAt: serverTimestamp(),
      };

      // Update in Firestore if recipe has Firestore ID
      if (recipe.id && !recipe.id.startsWith("local_")) {
        const recipeRef = doc(db, "recipes", recipe.id);
        await updateDoc(recipeRef, updatedRecipe);
      }

      // Update local context
      updateRecipe(recipe.id, updatedRecipe);

      setSaving(false);
      Alert.alert("Success", "Recipe updated successfully!");
      navigation.goBack();
    } catch (error) {
      setSaving(false);
      console.error("Error updating recipe:", error);
      Alert.alert("Error", `Failed to update recipe: ${error.message}`);
    }
  };

  if (!recipe) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Recipe not found</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formWrapper}>
        <Text style={styles.header}>Edit Recipe</Text>

        {/* Image Upload */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
          ) : (
            <Text style={styles.imageText}>Tap to change image</Text>
          )}
        </TouchableOpacity>

        {/* Inputs */}
        <TextInput
          placeholder="Recipe Title"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />

        <TextInput
          placeholder="Ingredients (comma separated)"
          value={ingredients}
          onChangeText={setIngredients}
          style={styles.input}
          multiline
        />

        <TextInput
          placeholder="Instructions (one step per line)"
          value={instructions}
          onChangeText={setInstructions}
          style={styles.input}
          multiline
        />

        <TextInput
          placeholder="Prep Time (e.g. 30 mins)"
          value={prepTime}
          onChangeText={setPrepTime}
          style={styles.input}
        />

        <TextInput
          placeholder="Difficulty (Easy/Medium/Hard)"
          value={difficulty}
          onChangeText={setDifficulty}
          style={styles.input}
        />

        <TextInput
          placeholder="Calories (e.g. 350)"
          value={calories}
          onChangeText={setCalories}
          style={styles.input}
          keyboardType="numeric"
        />

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30,
    backgroundColor: "#F9FAFB",
  },
  formWrapper: {
    width: "90%",
    maxWidth: 350,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
    color: "#111827",
  },
  imagePicker: {
    height: 150,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  imageText: {
    color: "#6B7280",
    fontSize: 14,
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  input: {
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
  },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#6B7280",
    fontWeight: "600",
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
  },
});
