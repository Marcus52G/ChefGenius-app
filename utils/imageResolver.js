// utils/imageResolver.js
// Centralized mapping for local images and a resolver helper
export const imageMap = {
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

export const DEFAULT_IMAGE = require("../assets/images/Ugali & Sukuma Wiki.png");

export function resolveImage(recipe) {
  if (!recipe) return DEFAULT_IMAGE;

  if (typeof recipe.image === "number") return recipe.image;

  if (typeof recipe.image === "string" && recipe.image.startsWith("http")) {
    return { uri: recipe.image };
  }

  if (recipe.title) {
    const key = recipe.title.trim().toLowerCase();
    if (imageMap[key]) return imageMap[key];
  }

  if (typeof recipe.image === "string" && recipe.image.trim()) {
    // Normalize and try to match key
    const key = recipe.image.trim().toLowerCase();
    // If path-like (e.g. ./assets/images/Ugali), extract basename
    const basenameMatch = key.match(/([^\\/]+?)(?:\.[a-z0-9]+)?$/i);
    const base = basenameMatch ? basenameMatch[1] : key;
    if (imageMap[base]) return imageMap[base];
    if (imageMap[key]) return imageMap[key];
  }

  return DEFAULT_IMAGE;
}
