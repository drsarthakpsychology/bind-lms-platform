const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

/** The app is self-contained: never resolve packages from the website's node_modules two folders up. */
const config = getDefaultConfig(__dirname);
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];
config.resolver.disableHierarchicalLookup = true;
if (process.env.EXPO_PUBLIC_PREVIEW === "1") {
  // The preview runs in any folder of any website, where the app may not write the page's address: its pages stand
  // after "#" instead. Only for scripts/preview-next.sh.
  config.resolver.resolveRequest = (context, name, platform) => {
    if (platform === "web" && /expo-router[/\\]build[/\\]/.test(context.originModulePath)) {
      if (/(^|\/)useLinking$/.test(name)) return context.resolveRequest(context, `${name}.native.js`, platform);
      if (/(^|\/)browserHistoryAdapter$/.test(name)) return { type: "sourceFile", filePath: path.resolve(__dirname, "src/next/preview-history.js") };
      if (/(^|\/)link\/linking$|^\.\/linking$/.test(name)) return { type: "sourceFile", filePath: path.resolve(__dirname, "src/next/preview-linking.js") };
    }
    return context.resolveRequest(context, name, platform);
  };
}
module.exports = config;
