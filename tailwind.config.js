/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    // PASSEN SIE DIESE PFADE AN IHR PROJEKT AN
    './app/**/*.{js,ts,jsx,tsx}',      // Für App Router in Next.js
    './pages/**/*.{js,ts,jsx,tsx}',    // Für Pages Router in Next.js
    './components/**/*.{js,ts,jsx,tsx}', // Für alle Komponenten
    './src/**/*.{js,ts,jsx,tsx}',       // Wenn Sie einen 'src'-Ordner verwenden
    './*.{js,ts,jsx,tsx}',             // Optional: Für Dateien direkt im Root-Verzeichnis
  ],
 theme: {
    extend: {
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '2rem',
          lg: '4rem',
          xl: '5rem',
          '2xl': '6rem',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1536px', // Hier können Sie die maximale Breite anpassen
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/forms'),
  ],
}

