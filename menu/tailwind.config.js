// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      keyframes: {
        slideUpPop: {
          "0%": {
            transform: "translate(-50%, 100%) scale(0.9)",
            opacity: "0",
          },
          "70%": {
            transform: "translate(-50%, -8px) scale(1.03)",
            opacity: "1",
          },
          "100%": {
            transform: "translate(-50%, 0) scale(1)",
            opacity: "1",
          },
        },
      },
      animation: {
        slideUpPop: "slideUpPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};
