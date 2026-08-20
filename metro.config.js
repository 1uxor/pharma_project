const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Packages that point 'react-native' field to uncompiled src/ — redirect to compiled lib/
const SRC_TO_LIB = {
  'react-native-screens': path.join(__dirname, 'node_modules/react-native-screens/lib/module/index.js'),
  'react-native-gesture-handler': path.join(__dirname, 'node_modules/react-native-gesture-handler/lib/module/index.js'),
};

const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // Stub react-native-maps on web
    if (moduleName === 'react-native-maps') {
      return {
        type: 'sourceFile',
        filePath: path.join(__dirname, 'src/mocks/MapViewMock.js'),
      };
    }
    // Force compiled output for packages with broken src/ on web
    if (SRC_TO_LIB[moduleName]) {
      return {
        type: 'sourceFile',
        filePath: SRC_TO_LIB[moduleName],
      };
    }
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
