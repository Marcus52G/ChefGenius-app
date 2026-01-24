import { registerRootComponent } from 'expo';
import App from './App';

// Debug log to confirm index.js runs in web builds
console.log("index.js: registerRootComponent called");
console.log("index.js: App component:", App);

registerRootComponent(App);
 