module.exports = function (api) {
  const platform = api.caller((caller) => caller?.platform) ?? "native";
  api.cache.using(() => platform);

  const extensions =
    platform === "web"
      ? [".web.tsx", ".web.ts", ".tsx", ".ts", ".web.js", ".js", ".jsx", ".json"]
      : [
          ".ios.tsx",
          ".ios.ts",
          ".android.tsx",
          ".android.ts",
          ".native.tsx",
          ".native.ts",
          ".tsx",
          ".ts",
          ".js",
          ".jsx",
          ".json",
        ];

  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@": "./src",
          },
          extensions,
        },
      ],
    ],
  };
};
