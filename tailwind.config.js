/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          150: '#dbeafe',
          850: '#1e3a8a',
          950: '#172554',
        },
        indigo: {
          150: '#e0e7ff',
          850: '#312e81',
          950: '#1e1b4b',
        },
        slate: {
          950: '#0f172a',
        },
        red: {
          750: '#b91c1c',
          850: '#991b1b',
        },
        amber: {
          850: '#92400e',
        }
      }
    },
  },
  plugins: [],
}
