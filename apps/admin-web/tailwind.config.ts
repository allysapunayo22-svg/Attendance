import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./apps/admin-web/app/**/*.{ts,tsx}",
    "./apps/admin-web/components/**/*.{ts,tsx}",
    "./apps/admin-web/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      spacing: {
        9.5: "2.375rem",
        13: "3.25rem"
      },
      borderWidth: {
        3: "3px"
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(15, 23, 42, 0.05)",
        card: "0 6px 24px -4px rgba(15, 23, 42, 0.06), 0 2px 6px -2px rgba(15, 23, 42, 0.03)",
        elevated: "0 18px 48px -12px rgba(30, 58, 138, 0.16), 0 4px 12px -4px rgba(15, 23, 42, 0.06)",
        glow: "0 10px 30px -6px rgba(37, 99, 235, 0.32)"
      },
      colors: {
        student: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554"
        },
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#0f172a",
          navy: "#0c1527",
          dark: "#070e1e"
        },
        ink: {
          DEFAULT: "#0f172a",
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617"
        }
      }
    }
  },
  plugins: []
};

export default config;
