// screens/WelcomeScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(null); // "signup" | "login" | "guest" | null
  const [imageError, setImageError] = useState(false); // fallback if background image fails to load

  const handleSignUp = () => {
    setLoading("signup");
    setTimeout(() => {
      setLoading(null);
      navigation.navigate("SignUp"); // Navigate to SignUpScreen
    }, 500);
  }; 

  const handleLogin = () => {
    setLoading("login");
    setTimeout(() => {
      setLoading(null);
      navigation.navigate("SignIn"); // Navigate to SignInScreen
    }, 500);
  };

  const handleGuest = () => {
    setLoading("guest");
    setTimeout(() => {
      setLoading(null);
      // Navigate to MainTabs which contains the tab bar
      navigation.navigate("MainTabs");
    }, 500);
  };

  return imageError ? (
    <View style={[styles.background, { backgroundColor: "#1f2937" }]}>
      <View style={styles.overlay}>
        {/* Logo */}
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>
            Chef<Text style={styles.logoHighlight}>Genius</Text>
          </Text>
        </View>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Unlock your inner chef. Discover amazing Kenyan recipes tailored just for you.
        </Text>

        {/* Signup Button */}
        <TouchableOpacity
          onPress={handleSignUp}
          style={[styles.button, styles.signupButton, loading && styles.disabled]}
          disabled={loading !== null}
          activeOpacity={0.8}
        >
          {loading === "signup" ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.signupText}>Create Account</Text>
          )}
        </TouchableOpacity>w

        {/* Login Button */}
        <TouchableOpacity
          onPress={handleLogin}
          style={[styles.button, styles.loginButton, loading && styles.disabled]}
          disabled={loading !== null}
          activeOpacity={0.8}
        >
          {loading === "login" ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.loginText}>Log In</Text>
          )}
        </TouchableOpacity>

        {/* Guest Button */}
        <TouchableOpacity
          onPress={handleGuest}
          disabled={loading !== null}
          style={styles.guestButton}
          activeOpacity={0.7}
        >
          {loading === "guest" ? (
            <ActivityIndicator color="#d1d5db" />
          ) : (
            <Text style={styles.guestText}>Continue as Guest</Text>
          )}
        </TouchableOpacity>
      </View>

      <StatusBar style="light" />
    </View>
  ) : (
    <ImageBackground
      source={require("../assets/images/welcome.jpg")}
      style={styles.background}
      resizeMode="cover"
      onError={() => setImageError(true)}
    >
      <View style={styles.overlay}>
        {/* Logo */}
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>
            Chef<Text style={styles.logoHighlight}>Genius</Text>
          </Text>
        </View>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Unlock your inner chef. Discover amazing Kenyan recipes tailored just for you.
        </Text>

        {/* Signup Button */}
        <TouchableOpacity
          onPress={handleSignUp}
          style={[styles.button, styles.signupButton, loading && styles.disabled]}
          disabled={loading !== null}
          activeOpacity={0.8}
        >
          {loading === "signup" ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.signupText}>Create Account</Text>
          )}
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity
          onPress={handleLogin}
          style={[styles.button, styles.loginButton, loading && styles.disabled]}
          disabled={loading !== null}
          activeOpacity={0.8}
        >
          {loading === "login" ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.loginText}>Log In</Text>
          )}
        </TouchableOpacity>

        {/* Guest Button */}
        <TouchableOpacity
          onPress={handleGuest}
          disabled={loading !== null}
          style={styles.guestButton}
          activeOpacity={0.7}
        >
          {loading === "guest" ? (
            <ActivityIndicator color="#d1d5db" />
          ) : (
            <Text style={styles.guestText}>Continue as Guest</Text>
          )}
        </TouchableOpacity>
      </View>

      <StatusBar style="light" />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { 
    flex: 1, 
    width: "100%", 
    height: "100%" 
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  logoBox: { 
    marginBottom: 20 
  },
  logoText: {
    fontSize: 40,
    fontWeight: "900",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  logoHighlight: { 
    color: "#3b82f6" 
  },
  subtitle: {
    fontSize: 16,
    color: "#e5e7eb",
    textAlign: "center",
    marginBottom: 30,
    maxWidth: 280,
    lineHeight: 22,
  },
  button: {
    width: 240, // Slightly wider for better touch
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  signupButton: { 
    backgroundColor: "#2563eb" 
  },
  loginButton: { 
    backgroundColor: "#fff" 
  },
  signupText: { 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 16 
  },
  loginText: { 
    color: "#111827", 
    fontWeight: "700", 
    fontSize: 16 
  },
  disabled: { 
    opacity: 0.7 
  },
  guestButton: { 
    marginTop: 12,
    paddingVertical: 8,
  },
  guestText: {
    fontSize: 14,
    color: "#d1d5db",
    textDecorationLine: "underline",
  },
}); 