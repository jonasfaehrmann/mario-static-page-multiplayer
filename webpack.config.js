const path = require("path");

module.exports = {
  entry: "./src/netplay-glue.ts",
  output: {
    filename: "netplay-bundle.js",
    path: path.resolve(__dirname, "public/js"),
    library: { name: "NetplayRoom", type: "window" },
    clean: false,
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: {
          loader: "ts-loader",
          options: { transpileOnly: true },
        },
        exclude: (modulePath) =>
          modulePath.includes("node_modules") &&
          !modulePath.includes("node_modules/netplayjs/src") &&
          !modulePath.includes("node_modules/@vramesh/netplayjs-common"),
      },
    ],
  },
};
