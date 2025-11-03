// webpack.config.js
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const ImageMinimizerPlugin = require("image-minimizer-webpack-plugin");
const { ProvidePlugin } = require("webpack");
const CopyPlugin = require("copy-webpack-plugin");
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

const isProd = process.env.NODE_ENV === "production";

module.exports = {
  mode: isProd ? "production" : "development",
  entry: {
    main: path.resolve(__dirname, "src", "index.js"),
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: isProd ? "js/[name].[contenthash:8].js" : "js/[name].js",
    assetModuleFilename: "assets/[name].[hash:8][ext]",
    publicPath: "/", // ajustar se for servir em subpath
  },
  devtool: isProd ? "source-map" : "eval-cheap-module-source-map",
  devServer: {
    static: path.resolve(__dirname, "dist"),
    port: 3000,
    open: true,
    hot: true,
    historyApiFallback: true,
  },
  performance: {
    hints: isProd ? "warning" : false,
    maxEntrypointSize: 512000,
    maxAssetSize: 512000,
  },
  module: {
    rules: [
      // JS/JSX
      {
        test: /\.m?js$/,
        exclude: /node_modules/,
        use: { loader: "babel-loader" },
      },

      // CSS / SASS
      {
        test: /\.css$/i,
        use: [
          isProd ? MiniCssExtractPlugin.loader : "style-loader",
          {
            loader: "css-loader",
            options: { sourceMap: !isProd, importLoaders: 1 },
          },
          // add "postcss-loader" if you want autoprefixer
        ],
      },

      // Images (asset modules)
      {
        test: /\.(png|jpe?g|gif|webp|avif|svg)$/i,
        type: "asset",
        parser: {
          dataUrlCondition: { maxSize: 8 * 1024 }, // inline < 8kb
        },
      },

      // Fonts
      {
        test: /\.(woff(2)?|ttf|eot)$/i,
        type: "asset/resource",
        generator: {
          filename: "fonts/[name].[hash:8][ext]",
        },
      },
    ],
  },
  optimization: {
    runtimeChunk: "single",
    splitChunks: {
      chunks: "all",
      maxInitialRequests: 10,
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          chunks: "all",
          priority: -10,
        },
        styles: {
          name: "styles",
          test: /\.css$/,
          chunks: "all",
          enforce: true,
        },
      },
    },
    minimize: isProd,
    minimizer: [
      new TerserPlugin({
        parallel: true,
        terserOptions: { compress: { drop_console: true } },
      }),
      new CssMinimizerPlugin(),
    ],
  },
  plugins: [
    new CleanWebpackPlugin(),
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
      minify: isProd && {
        collapseWhitespace: true,
        removeComments: true,
        removeRedundantAttributes: true,
        useShortDoctype: true,
      },
    }),
    new MiniCssExtractPlugin({
      filename: isProd ? "css/[name].[contenthash:8].css" : "css/[name].css",
    }),
    // Copy static assets (favicon, manifest, robots, sitemap)
    new CopyPlugin({
      patterns: [
        { from: "public/static", to: "static" }, // configure se precisar
        { from: "public/robots.txt", to: "." },
        { from: "public/sitemap.xml", to: "." },
      ],
    }),

    // Optional: bundle analyzer (ativar com env ANALYZE=1)
    ...(process.env.ANALYZE === "1" ? [new BundleAnalyzerPlugin()] : []),

    // Useful globals (ex: $ if using jquery) - exemplo
    new ProvidePlugin({
      // $: "jquery",
      // jQuery: "jquery",
    }),
  ],
  // image optimization plugin (aplica em produção)
  ...(isProd
    ? {
        plugins: [
          // keep previously declared plugins + image optimizer
        ],
        // After config is created, augment plugins array to include image min
      }
    : {}),
};
