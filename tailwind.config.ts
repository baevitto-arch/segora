import type { Config } from "tailwindcss";  
  
const config: Config = {  
  content: [  
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",  
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",  
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",  
  ],  
  darkMode: 'class',  
  theme: {  
    extend: {  
      colors: {  
        primary: {  
          50: '#E0F2FE',  
          100: '#BAE6FD',  
          200: '#7DD3FC',  
          300: '#38BDF8',  
          400: '#0EA5E9',  
          500: '#0284C7',  
          600: '#0369A1',  
          700: '#075985',  
          800: '#0C4A6E',  
          900: '#0C1A2E',  
        }, 
        secondary: {  
          50: '#F0F9FF',  
          100: '#E0F2FE',  
          200: '#BAE6FD',  
          300: '#7DD3FC',  
          400: '#38BDF8',  
          500: '#0EA5E9',  
          600: '#0284C7',  
        },  
        light: {  
          bg: '#FFFFFF',  
          surface: '#F0F9FF',  
          border: '#E2E8F0',  
          text: '#0C1A2E',  
          textMuted: '#64748B',  
        },  
        dark: {  
          bg: '#0F172A',  
          surface: '#1E293B',  
          border: '#334155',  
          text: '#F1F5F9',  
          textMuted: '#94A3B8',  
        },  
      },  
    },  
  },  
  plugins: [],  
};  
export default config; 
