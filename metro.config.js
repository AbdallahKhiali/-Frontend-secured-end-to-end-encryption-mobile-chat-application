const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// On ignore le champ "exports" (qui pointe vers des builds ESM cassées).
config.resolver.unstable_enablePackageExports = false;

// Les builds ESM de libsodium sont cassées (elles importent "./libsodium.mjs",
// absent du paquet). On force la résolution vers les builds CommonJS valides.
const aliases = {
  'libsodium-wrappers': path.resolve(
    __dirname,
    'node_modules/libsodium-wrappers/dist/modules/libsodium-wrappers.js'
  ),
  'libsodium-wrappers-sumo': path.resolve(
    __dirname,
    'node_modules/libsodium-wrappers-sumo/dist/modules-sumo/libsodium-wrappers.js'
  ),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (aliases[moduleName]) {
    return { type: 'sourceFile', filePath: aliases[moduleName] };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
