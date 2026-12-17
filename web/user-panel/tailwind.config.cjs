const sharedPreset = require('@masonvault/shared-ui/tailwind-preset');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [sharedPreset],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../shared-ui/src/**/*.{js,ts,jsx,tsx}',
  ],
};
