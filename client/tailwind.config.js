export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        noche: {
          900: "#0a0e14",
          800: "#121a28",
          700: "#1f2a3d",
          600: "#2a374e",
        },
        triaje: {
          rojo: "#ef4444",
          naranja: "#f97316",
          amarillo: "#facc15",
          verde: "#22c55e",
          azul: "#3b82f6",
        },
      },
      keyframes: {
        "pulse-call": {
          "0%, 100%": {
            transform: "scale(1)",
            boxShadow: "0 0 0 0 rgba(255,255,255,0.25)",
          },
          "50%": {
            transform: "scale(1.015)",
            boxShadow: "0 0 0 28px rgba(255,255,255,0)",
          },
        },
        marquesina: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "flash-row": {
          "0%, 100%": { backgroundColor: "rgba(255,255,255,0)" },
          "30%, 70%": { backgroundColor: "rgba(255,255,255,0.14)" },
        },
      },
      animation: {
        "pulse-call": "pulse-call 1.6s ease-in-out infinite",
        marquesina: "marquesina 30s linear infinite",
        "flash-row": "flash-row 2.5s ease-in-out 2",
      },
    },
  },
  plugins: [],
};