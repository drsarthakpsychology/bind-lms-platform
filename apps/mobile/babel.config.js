module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // Load only the icons the app uses (see the plugin for why).
    plugins: ["./plugins/babel-lucide-icons"],
  };
};
