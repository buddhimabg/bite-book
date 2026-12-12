module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo also adds the Reanimated/worklets plugin automatically.
  return { presets: ['babel-preset-expo'] };
};
