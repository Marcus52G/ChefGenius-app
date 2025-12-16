// screens/AddRecipeScreen.js
import React, { useState, useContext } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase";
import { uploadImageToStorage } from "../utils/imageUpload";

export default function AddRecipeScreen() {
  const { addRecipe } = useContext(RecipeContext);
  const { currentUser } = useContext(AuthContext);
  const navigation = useNavigation();

  const [title, setTitle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [calories, setCalories] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);

  // Image picker
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSave = async () => {
    if (!title || !ingredients || !instructions) {
      Alert.alert("Missing Fields", "Please fill in all required fields");
      return;
    }

    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to add a recipe");
      return;
    }

    setUploading(true);

    try {
      // Upload image to Firebase Storage if provided
      let imageURL = null;
      if (imageUri) {
        imageURL = await uploadImageToStorage(imageUri, currentUser.uid);
      }

      // Create recipe object
      const newRecipe = {
        title,
        description: "",
        image: imageURL || "https://picsum.photos/seed/" + Date.now() + "/400/300",
        prepTime: prepTime || "Not specified",
        difficulty: difficulty || "Not specified",
        calories: calories ? parseInt(calories) : 0,
        ingredients: ingredients.split(",").map((i) => i.trim()).filter(i => i),
        instructions: instructions.split("\n").map((s) => s.trim()).filter(s => s),
        tags: tags.length > 0 ? tags : ["Custom"],
        userId: currentUser.uid,
        userName: currentUser.displayName || "Anonymous",
        userEmail: currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Save to Firestore
      const docRef = await addDoc(collection(db, "recipes"), newRecipe);

      // Increment recipe count in user profile
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        recipeCount: increment(1)
      });

      // Also add to local context
      addRecipe({ ...newRecipe, id: docRef.id });

      setUploading(false);
      Alert.alert("Success", "Recipe saved successfully!");
      
      // Navigate to preview
      navigation.navigate("RecipePreview", { recipe: { ...newRecipe, id: docRef.id } });
    } catch (error) {
      setUploading(false);
      console.error("Error saving recipe:", error);
      Alert.alert("Error", `Failed to save recipe: ${error.message}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formWrapper}>
        <Text style={styles.header}>Add New Recipe</Text>

        {/* Image Upload */}
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
          ) : (
            <Text style={styles.imageText}>Tap to upload image</Text>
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

        {/* Tags Input */}
        <View style={styles.tagsSection}>
          <Text style={styles.tagsLabel}>Add Tags (for better categorization)</Text>
          <View style={styles.tagInputRow}>
            <TextInput
              placeholder="Enter a tag"
              value={tagInput}
              onChangeText={setTagInput}
              style={styles.tagInput}
              onSubmitEditing={addTag}
            />
            <TouchableOpacity style={styles.addTagButton} onPress={addTag}>
              <Text style={styles.addTagButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Display Tags */}
          {tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <TouchableOpacity onPress={() => removeTag(tag)} style={styles.tagRemove}>
                    <Text style={styles.tagRemoveText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          {tags.length === 0 && (
            <Text style={styles.noTagsText}>No tags added yet</Text>
          )}
        </View>
        <TouchableOpacity 
          style={[styles.button, uploading && styles.buttonDisabled]} 
          onPress={handleSave}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Save Recipe</Text>
          )}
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
  tagsSection: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  tagsLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  tagInputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  tagInput: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
  },
  addTagButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addTagButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  tagText: {
    color: "#1E40AF",
    fontSize: 12,
    fontWeight: "600",
  },
  tagRemove: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#BFDBFE",
    justifyContent: "center",
    alignItems: "center",
  },
  tagRemoveText: {
    color: "#1E40AF",
    fontSize: 10,
    fontWeight: "bold",
  },
  noTagsText: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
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
});
