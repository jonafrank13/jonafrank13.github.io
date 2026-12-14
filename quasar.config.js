/* eslint-env node */

const { configure } = require('quasar/wrappers')

module.exports = configure(function (/* ctx */) {
  return {
    // https://v2.quasar.dev/quasar-cli-webpack/supporting-ts
    supportTS: false,

    // https://v2.quasar.dev/quasar-cli-webpack/prefetch-feature
    // preFetch: true,

    // app boot file (/src/boot)
    // --> boot files are part of "main.js"
    // https://v2.quasar.dev/quasar-cli-webpack/boot-files
    boot: [
      'addressbar-color',
      'icons', // tree-shaken SVG icons instead of the full Material Icons webfont
      'reveal', // v-reveal scroll animations
      'tilt', // v-tilt pointer-follow card tilt (desktop only)
      { path: 'easter-eggs', server: false }
    ],

    // https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-css
    css: [
      'app.scss'
    ],

    // https://github.com/quasarframework/quasar/tree/dev/extras
    // Fonts are self-hosted (public/fonts) and icons are SVG, so no extras are needed.
    extras: [],

    // Disable Quasar's single "vendor" chunk (it pulls every route's dependencies
    // into the first page load); splitChunks is configured in build.chainWebpack.
    vendor: {
      disable: true
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-build
    build: {
      vueRouterMode: 'hash', // available values: 'hash', 'history'

      // Sass/SCSS preprocessor options
      sassLoaderOptions: {
        // use sass (dart-sass) instead of node-sass
        implementation: require('sass')
      },

      // transpile: false,
      // publicPath: '/',

      // Add dependencies for transpiling with Babel (Array of string/regex)
      // (from node_modules, which are not transpiled by default):
      // transpileDependencies: [],

      // rtl: true, // https://quasar.dev/options/rtl-support
      // preloadChunks: true,
      // showProgress: false,
      // gzip: true,

      // `ANALYZE=1 npx quasar build` writes dist/bundle-report.html
      analyze: process.env.ANALYZE
        ? { analyzerMode: 'static', reportFilename: '../bundle-report.html', openAnalyzer: false }
        : false,

      // Options below are automatically set depending on the env, set them if you want to override
      // extractCSS: false,

      // https://v2.quasar.dev/quasar-cli-webpack/handling-webpack
      // "chain" is a webpack-chain object https://github.com/neutrinojs/webpack-chain
      chainWebpack (chain) {
        chain.optimization.splitChunks({
          chunks: 'all',
          cacheGroups: {
            // Vue, router and the Quasar runtime change rarely: keep them in one
            // long-term-cacheable chunk that every page needs.
            framework: {
              name: 'framework',
              test: /[\\/]node_modules[\\/](@vue|vue|vue-router|quasar[\\/]src[\\/](install-quasar|vue-plugin|plugins|utils|composables)|core-js)[\\/]/,
              chunks: 'initial',
              priority: 20,
              enforce: true
            },
            // Everything else from node_modules stays with the route that uses it
            // (e.g. device-detector-js only loads on /you).
            defaultVendors: {
              test: /[\\/]node_modules[\\/]/,
              priority: -10,
              reuseExistingChunk: true
            },
            default: {
              minChunks: 2,
              priority: -20,
              reuseExistingChunk: true
            }
          }
        })
      }
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-devServer
    devServer: {
      server: {
        type: 'http'
      },
      port: 8080,
      open: true // opens browser window automatically
    },

    // https://v2.quasar.dev/quasar-cli-webpack/quasar-config-js#Property%3A-framework
    framework: {
      config: {
        dark: true
      },

      iconSet: 'svg-material-icons', // Quasar icon set (SVG, tree-shaken)
      lang: 'en-US', // Quasar language pack

      // For special cases outside of where the auto-import strategy can have an impact
      // (like functional components as one of the examples),
      // you can manually specify Quasar components/directives to be available everywhere:
      //
      // components: [],
      // directives: [],

      // Quasar plugins
      plugins: [
        'AddressbarColor',
        'AppFullscreen',
        'Notify',
        'Dark'
      ]
    },

    // animations: 'all', // --- includes all animations
    // https://quasar.dev/options/animations
    // Only the animate.css animations the site actually uses (was 'all', ~70KB of CSS)
    animations: ['heartBeat', 'bounceIn', 'bounceOut', 'slideInUp', 'slideOutDown'],

    // https://v2.quasar.dev/quasar-cli-webpack/developing-ssr/configuring-ssr
    ssr: {
      pwa: false,

      // manualStoreHydration: true,
      // manualPostHydrationTrigger: true,

      prodPort: 3000, // The default port that the production server should use
                      // (gets superseded if process.env.PORT is specified at runtime)

      maxAge: 1000 * 60 * 60 * 24 * 30,
        // Tell browser when a file from the server should expire from cache (in ms)

      // chainWebpackWebserver (chain) {},

      middlewares: [
        // ctx.prod ? 'compression' : '',
        'render' // keep this as last one
      ]
    },

    // https://v2.quasar.dev/quasar-cli-webpack/developing-pwa/configuring-pwa
    pwa: {
      workboxPluginMode: 'GenerateSW', // 'GenerateSW' or 'InjectManifest'
      workboxOptions: {}, // only for GenerateSW

      // for the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
      // if using workbox in InjectManifest mode
      // chainWebpackCustomSW (chain) {},

      manifest: {
        name: 'Jona Frank',
        short_name: 'Personal Website',
        description: 'Personal Website of Jona Frank (jona.mailbox@gmail.com)',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#1a2936',
        icons: [
          {
            src: 'icons/favicon-128x128.png',
            sizes: '128x128',
            type: 'image/png'
          },
          {
            src: 'icons/favicon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/favicon-256x256.png',
            sizes: '256x256',
            type: 'image/png'
          },
          {
            src: 'icons/favicon-384x384.png',
            sizes: '384x384',
            type: 'image/png'
          },
          {
            src: 'icons/favicon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-cordova-apps/configuring-cordova
    cordova: {
      // noIosLegacyBuildFlag: true, // uncomment only if you know what you are doing
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-capacitor-apps/configuring-capacitor
    capacitor: {
      hideSplashscreen: true
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-webpack/developing-electron-apps/configuring-electron
    electron: {
      bundler: 'packager', // 'packager' or 'builder'

      packager: {
        // https://github.com/electron-userland/electron-packager/blob/master/docs/api.md#options
        // OS X / Mac App Store
        // appBundleId: '',
        // appCategoryType: '',
        // osxSign: '',
        // protocol: 'myapp://path',
        // Windows only
        // win32metadata: { ... }
      },

      builder: {
        // https://www.electron.build/configuration/configuration
        appId: 'jonafrank13.github.io'
      },

      // "chain" is a webpack-chain object https://github.com/neutrinojs/webpack-chain
      // chainWebpackMain (chain) {},
      // chainWebpackPreload (chain) {},
    }
  }
})
