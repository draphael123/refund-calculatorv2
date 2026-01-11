import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        fountain: {
          50: "#f0fdfc",
          100: "#ccfbf6",
          200: "#99f6ed",
          300: "#5ee9de",
          400: "#2dd4c8",
          500: "#14b8ab",
          600: "#0d948c",
          700: "#0f7571",
          800: "#115d5b",
          900: "#134d4b",
          950: "#042f2e",
        },
        sand: {
          50: "#fdfcfb",
          100: "#f7f3ef",
          200: "#ede5dc",
          300: "#dfd1c2",
          400: "#c9b29d",
          500: "#b8987f",
          600: "#a98369",
          700: "#8d6b56",
          800: "#745849",
          900: "#5f4a3d",
        },
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;

