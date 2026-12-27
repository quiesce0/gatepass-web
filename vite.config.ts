import path from "node:path";
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { devtools } from "@tanstack/devtools-vite";

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      codeSplittingOptions: {
        defaultBehavior: [
          [
            "component",
            "pendingComponent",
            "errorComponent",
            "notFoundComponent",
          ],
        ],
      },
    }),
    react(),
    babel({
      presets: [reactCompilerPreset()],
    }),
    tailwindcss(),
    devtools(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 15_000,
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](?:react|react-dom|scheduler)/,
              priority: 40,
            },
            {
              name: "tanstack-vendor",
              test: /node_modules[\\/]@tanstack/,
              priority: 35,
            },
            {
              name: "ui-vendor",
              test: /node_modules[\\/](?:@base-ui|@hugeicons|@floating-ui|react-day-picker|class-variance-authority)/,
              priority: 30,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](?:motion|framer-motion)/,
              priority: 25,
            },
            {
              name: "charts-vendor",
              test: /node_modules[\\/](?:recharts|d3-.*|victory-vendor)/,
              priority: 20,
            },
            {
              name: "pdf-vendor",
              test: /node_modules[\\/]@react-pdf/,
              priority: 20,
            },
            {
              name: "utils-vendor",
              test: /node_modules[\\/](?:date-fns|valibot|ky|ua-parser-js)/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 3000,
  },
});
