const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// This repo has two versions of React. Expo makes everything use the app's in the native bundle,
// but not in the webview's, where a second one breaks hooks.
config.resolver.resolveRequest = (context, name, platform) => {
  const isReact = /^react(-dom)?($|\/)/.test(name);
  return context.resolveRequest(
    isReact ? { ...context, originModulePath: __filename } : context,
    name,
    platform,
  );
};

module.exports = config;
