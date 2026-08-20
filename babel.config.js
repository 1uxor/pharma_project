module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@theme': './src/theme',
            '@components': './src/components',
            '@screens': './src/screens',
            '@hooks': './src/hooks',
            '@services': './src/services',
            '@providers': './src/providers',
            '@navigation': './src/navigation',
            '@localization': './src/localization',
            '@utils': './src/utils',
            '@data': './src/data',
            '@context': './src/context',
          },
        },
      ],
    ],
  };
};
