// CommonJS PostCSS config for projects using "type": "module" in package.json
let tailwindAvailable = false;
try {
  require.resolve('tailwindcss');
  tailwindAvailable = true;
} catch (e) {
  tailwindAvailable = false;
}

module.exports = {
  plugins: Object.assign(
    {},
    tailwindAvailable ? { 'tailwindcss': {} } : {},
    { 'autoprefixer': {} }
  )
};
