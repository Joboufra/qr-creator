/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#17202b",
        muted: "#56616f",
        control: "#7d8896",
        line: "#d5dbe3",
        soft: "#eef1f5",
        focus: "#2f6bff",
        danger: "#b3122a",
      },
    },
  },
  plugins: [],
};
