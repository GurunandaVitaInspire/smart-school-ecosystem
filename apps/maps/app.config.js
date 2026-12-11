// Adds a sub-path when built for the combined site (EXPO_PUBLIC_BASE_PATH=/maps); empty = domain root.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_PUBLIC_BASE_PATH || '' },
});
