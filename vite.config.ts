import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   // base: process.env.REACT_APP_MAPBOX_TOKEN,
//   optimizeDeps: {
//     exclude: ["lucide-react"],
//   },
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// });

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    define: {
      "process.env.SOME_KEY": JSON.stringify(env.SOME_KEY),
    },
    server: {
      // host: "::",
      host: true,
      port: 8080,
      allowedHosts: true,
    },
    plugins: [react()],
    // base: process.env.VITE_BASE_PATH || "/wrti_app",
    // base: process.env.REACT_APP_MAPBOX_TOKEN,
    optimizeDeps: {
      include: ["lucide-react"],
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});

// export default defineConfig({
//   plugins: [react()],
//   base: process.env.VITE_BASE_PATH || "/wrti_app",
//   optimizeDeps: {
//     exclude: ["lucide-react"],
//   },
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// });

// export default defineConfig({
//   plugins: [react()],
//   base: "/",
//   optimizeDeps: {
//     exclude: ["lucide-react"],
//   },
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// });
