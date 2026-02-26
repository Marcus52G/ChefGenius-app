// screens/DetailsScreen.js
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { AuthContext } from "../context/AuthContext";
import { resolveImage } from '../utils/imageResolver';
import { RecipeContext } from "../context/RecipeContext";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import api from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DetailsScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { currentUser } = useContext(AuthContext);
  const { deleteRecipe } = useContext(RecipeContext);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [userData, setUserData] = useState(null);

  // Accept either { recipe } or the recipe object directly in params
  const maybeParams = route?.params || {};
  const recipe = maybeParams.recipe || maybeParams;

  // Check if current user owns this recipe
  const isOwner = currentUser && (recipe?.userId === currentUser.uid || recipe?.userEmail === currentUser.email);

  // Defensive fallbacks for common fields and alternate names
  const title = recipe?.title || "Recipe";
  const imageSource = resolveImage(recipe) || { uri: `https://picsum.photos/seed/${title}/800/600` };
  const prepTime = recipe?.prepTime || recipe?.time || "—";
  const difficulty = recipe?.difficulty || "—";
  const calories = recipe?.calories || recipe?.cal || "—";
  const ingredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients : [];
  const instructions = Array.isArray(recipe?.instructions)
    ? recipe.instructions
    : Array.isArray(recipe?.steps)
    ? recipe.steps
    : [];

  useEffect(() => {
    loadComments();
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem('userData');
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const loadComments = async () => {
    try {
      if (recipe?.id || recipe?._id) {
        const recipeId = recipe.id || recipe._id;
        const fetchedComments = await api.getComments(recipeId);
        setComments(fetchedComments);
      }
    } catch (error) {
      console.log('Error loading comments:', error);
    }
  };

  const handleAddComment = async () => {
    if (commentText.trim() && userData) {
      setLoading(true);
      const recipeId = recipe?.id || recipe?._id;
      const { success, error: apiError } = await api.addComment(
        commentText,
        recipeId,
        userData.name
      );
      setLoading(false);
      if (success) {
        setCommentText("");
        loadComments();
      }
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Recipe",
      "Are you sure you want to delete this recipe? This action cannot be undone.",
      [
        { text: "Cancel", onPress: () => {}, style: "cancel" },
        {
          text: "Delete",
          onPress: async () => {
            await performDelete();
          },
          style: "destructive",
        },
      ]
    );
  };

  const performDelete = async () => {
    setDeleting(true);
    try {
      // Delete from Firestore if it has a Firestore ID
      if (recipe?.id && !recipe.id.startsWith("local_")) {
        const recipeRef = doc(db, "recipes", recipe.id);
        await deleteDoc(recipeRef);
      }

      // Delete from local context
      deleteRecipe(recipe.id);

      setDeleting(false);
      Alert.alert("Success", "Recipe deleted successfully!");
      navigation.goBack();
    } catch (error) {
      setDeleting(false);
      console.error("Error deleting recipe:", error);
      Alert.alert("Error", `Failed to delete recipe: ${error.message}`);
    }
  };

  if (!recipe || Object.keys(recipe).length === 0) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.missingText}>No recipe data available.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          {isOwner && (
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity
                onPress={() => navigation.navigate("Edit", { recipe })}
                style={styles.editButton}
                disabled={deleting}
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                style={styles.deleteButton}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.deleteButtonText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.imageWrap}>
          <Image source={imageSource} style={styles.image} />
        </View>

        <Text style={styles.title}>{title}</Text>

        <Text style={styles.meta}>
          {prepTime} • {difficulty} • {calories}
        </Text>

        <Text style={styles.section}>Ingredients</Text>
        {ingredients.length > 0 ? (
          ingredients.map((ing, idx) => (
            <Text key={idx} style={styles.text}>
              • {ing}
            </Text>
          ))
        ) : (
          <Text style={styles.text}>No ingredients listed.</Text>
        )}

        <Text style={styles.section}>Instructions</Text>
        {instructions.length > 0 ? (
          instructions.map((step, idx) => (
            <Text key={idx} style={styles.text}>
              {idx + 1}. {step}
            </Text>
          ))
        ) : (
          <Text style={styles.text}>No instructions available.</Text>
        )}

        <Text style={styles.section}>Comments</Text>
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor="#999"
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          <TouchableOpacity style={styles.commentButton} onPress={handleAddComment}>
            <Text style={styles.commentButtonText}>Post</Text>
          </TouchableOpacity>
        </View>

        {comments.length > 0 ? (
          comments.map((comment) => (
            <View key={comment.id} style={styles.commentBox}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentAuthor}>{comment.author}</Text>
                <Text style={styles.commentTime}>{comment.time}</Text>
              </View>
              <Text style={styles.commentText}>{comment.text}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.text}>No comments yet. Be the first to comment!</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF" },
  container: { flex: 1, paddingHorizontal: 16 },
  contentContainer: { paddingBottom: 40 },
  headerRow: {
    height: 48,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  backText: { fontSize: 22, color: "#374151" },
  actionButtonsContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  editButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },

  imageWrap: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
    marginBottom: 16,
  },
  image: { width: "100%", height: 240, resizeMode: "cover" },

  title: { fontSize: 24, fontWeight: "700", color: "#111827", marginBottom: 8 },
  meta: { color: "#6B7280", marginBottom: 16 },

  section: { fontSize: 18, fontWeight: "700", marginTop: 12, marginBottom: 8, color: "#111827" },
  text: { marginTop: 8, fontSize: 16, color: "#374151", lineHeight: 22 },

  commentInputContainer: { flexDirection: "row", marginBottom: 16, gap: 8 },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 80,
    backgroundColor: "#FAFAFA",
  },
  commentButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  commentButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  commentBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#2563EB",
  },
  commentHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  commentAuthor: { fontWeight: "700", color: "#111827", fontSize: 14 },
  commentTime: { color: "#9CA3AF", fontSize: 12 },
  commentText: { color: "#374151", fontSize: 14, lineHeight: 20 },

  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FFF" },
  missingText: { color: "#6B7280", fontSize: 16 },
});
