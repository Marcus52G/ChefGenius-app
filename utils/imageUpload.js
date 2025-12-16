// utils/imageUpload.js
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase";
import * as FileSystem from "expo-file-system";

/**
 * Upload image to Firebase Storage
 * @param {string} imageUri - Local URI of the image from ImagePicker
 * @param {string} userId - Current user's UID
 * @returns {Promise<string>} - Download URL of the uploaded image
 */
export const uploadImageToStorage = async (imageUri, userId) => {
  if (!imageUri) {
    throw new Error("Image URI is required");
  }

  if (!userId) {
    throw new Error("User ID is required");
  }

  try {
    // Create a unique filename
    const timestamp = Date.now();
    const fileName = `recipes/${userId}/${timestamp}-${Math.random().toString(36).substr(2, 9)}.jpg`;

    // Read the image file
    const fileBase64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Convert base64 to blob
    const blob = await (async () => {
      const res = await fetch(`data:image/jpeg;base64,${fileBase64}`);
      return res.blob();
    })();

    // Create storage reference
    const storageRef = ref(storage, fileName);

    // Upload file
    const snapshot = await uploadBytes(storageRef, blob, {
      contentType: "image/jpeg",
    });

    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;
  } catch (error) {
    console.error("Image upload error:", error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};

/**
 * Upload image with progress callback
 * @param {string} imageUri - Local URI of the image
 * @param {string} userId - Current user's UID
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<string>} - Download URL
 */
export const uploadImageWithProgress = async (imageUri, userId, onProgress) => {
  if (!imageUri || !userId) {
    throw new Error("Image URI and User ID are required");
  }

  try {
    const timestamp = Date.now();
    const fileName = `recipes/${userId}/${timestamp}-${Math.random().toString(36).substr(2, 9)}.jpg`;

    // Read the image file
    const fileBase64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Simulate progress
    if (onProgress) {
      onProgress(30);
    }

    const blob = await (async () => {
      const res = await fetch(`data:image/jpeg;base64,${fileBase64}`);
      return res.blob();
    })();

    if (onProgress) {
      onProgress(60);
    }

    const storageRef = ref(storage, fileName);
    const snapshot = await uploadBytes(storageRef, blob, {
      contentType: "image/jpeg",
    });

    if (onProgress) {
      onProgress(90);
    }

    const downloadURL = await getDownloadURL(snapshot.ref);

    if (onProgress) {
      onProgress(100);
    }

    return downloadURL;
  } catch (error) {
    console.error("Image upload with progress error:", error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};
