// Minimal Vite config — avoid importing external plugins to reduce bootstrap failures
export default {
  define: {
    'process.env': process.env
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    hmr: {
      overlay: false
    }
  }
};
