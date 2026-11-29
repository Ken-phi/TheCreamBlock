/* Tailwind v3 config. Loaded after the Play CDN script; for a CLI build, move this into tailwind.config.js as module.exports. */
tailwind.config = {
  theme: {
    extend: {
      colors: { ink: "#0f0d1a", mist: "#f5f9ff", purple: "#4b14c4", deep: "#24094f", lilac: "#b9a4f0", sky: "#cfe6ff", muted: "#55536a", graham: "#c98f56" },
      fontFamily: { display: ["Chewy", "cursive"], body: ["Nunito", "system-ui", "sans-serif"] },
    },
  },
};
