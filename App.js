// App.js
import React from "react";
import { Platform, View, Text, StyleSheet } from "react-native";

// Temporarily comment out complex imports to isolate the issue
// import { RecipeProvider } from "./context/RecipeContext";
// import { AuthProvider } from "./context/AuthContext";
// import AppNavigator from "./navigation/Appnavigator";

// Error boundary to catch render errors and show them on screen
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    console.error("ErrorBoundary: getDerivedStateFromError", error);
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary: componentDidCatch", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.error) {
      console.error("ErrorBoundary: rendering error state", this.state.error);
      return (
        <View style={styles.debugRoot}>
          <Text style={styles.debugText}>Error caught: {this.state.error.message}</Text>
          <Text style={styles.debugText}>Stack: {this.state.error.stack?.substring(0, 200)}</Text>
          <Text style={styles.debugText}>Check console for full details</Text>
        </View>
      );
    }
    console.log("ErrorBoundary: rendering children");
    return this.props.children;
  }
}

// Test with just the navigator first
export default function App() {
  console.log("App.js: starting render, platform=", Platform.OS);

  try {
    // Step 1: Test basic render
    console.log("App.js: testing basic render");
    /*
    return (
      <ErrorBoundary>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'green' }}>
          <Text style={{ fontSize: 24, color: 'white' }}>Step 1: Basic render works</Text>
        </View>
      </ErrorBoundary>
    );
    */

    // Step 2: Uncomment to test navigator
    console.log("App.js: testing navigator");
    /*
    const AppNavigator = require("./navigation/Appnavigator").default;
    return (
      <ErrorBoundary>
        <AppNavigator />
      </ErrorBoundary>
    );
    */

    // Step 3: Uncomment to test contexts
    console.log("App.js: testing contexts");
    const { RecipeProvider } = require("./context/RecipeContext");
    const { AuthProvider } = require("./context/AuthContext");
    const AppNavigator = require("./navigation/Appnavigator").default;
    return (
      <ErrorBoundary>
        <AuthProvider>
          <RecipeProvider>
            <AppNavigator />
          </RecipeProvider>
        </AuthProvider>
      </ErrorBoundary>
    );

  } catch (error) {
    console.error("App.js: caught error in render", error);
    return (
      <View style={styles.debugRoot}>
        <Text style={styles.debugText}>App.js error: {error.message}</Text>
        <Text style={styles.debugText}>Check console for stack trace</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  debugRoot: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff", padding: 20 },
  debugText: { fontSize: 14, color: "#111", marginBottom: 10, textAlign: 'center' },
});