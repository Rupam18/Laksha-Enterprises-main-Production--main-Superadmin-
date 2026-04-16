/**
 * CRACO Configuration for Build Optimization
 * Overrides Create React App webpack configuration
 */

const path = require('path');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const CompressionPlugin = require('compression-webpack-plugin');

module.exports = {
  // Webpack configuration overrides
  webpack: {
    // Path aliases for cleaner imports
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@hooks': path.resolve(__dirname, 'src/hooks'),
      '@services': path.resolve(__dirname, 'src/services'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@config': path.resolve(__dirname, 'src/config'),
      '@contexts': path.resolve(__dirname, 'src/contexts'),
      '@assets': path.resolve(__dirname, 'src/assets')
    },
    
    // Webpack plugins for optimization
    plugins: {
      add: [
        // Bundle analyzer for production builds
        ...(process.env.ANALYZE_BUNDLE === 'true' ? [
          new BundleAnalyzerPlugin({
            analyzerMode: 'static',
            openAnalyzer: false,
            reportFilename: 'bundle-report.html'
          })
        ] : []),
        
        // Gzip compression for production
        ...(process.env.NODE_ENV === 'production' ? [
          new CompressionPlugin({
            algorithm: 'gzip',
            test: /\.(js|css|html|svg)$/,
            threshold: 8192,
            minRatio: 0.8
          })
        ] : [])
      ]
    },
    
    // Webpack optimization configuration
    configure: (webpackConfig, { env, paths }) => {
      // Production optimizations
      if (env === 'production') {
        // Code splitting optimization
        webpackConfig.optimization = {
          ...webpackConfig.optimization,
          splitChunks: {
            chunks: 'all',
            cacheGroups: {
              // Vendor chunk for third-party libraries
              vendor: {
                test: /[\\/]node_modules[\\/]/,
                name: 'vendors',
                chunks: 'all',
                priority: 10
              },
              // Common chunk for shared code
              common: {
                name: 'common',
                minChunks: 2,
                chunks: 'all',
                priority: 5,
                reuseExistingChunk: true
              },
              // React chunk
              react: {
                test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
                name: 'react',
                chunks: 'all',
                priority: 20
              },
              // UI library chunk
              ui: {
                test: /[\\/]node_modules[\\/](@headlessui|@heroicons)[\\/]/,
                name: 'ui',
                chunks: 'all',
                priority: 15
              }
            }
          },
          // Runtime chunk optimization
          runtimeChunk: {
            name: 'runtime'
          }
        };
        
        // Minimize bundle size
        webpackConfig.resolve.alias = {
          ...webpackConfig.resolve.alias,
          // Ensure default entry points are used for React packages
          'react': 'react',
          'react-dom': 'react-dom'
        };
      }
      
      // Development optimizations
      if (env === 'development') {
        // Faster builds in development
        webpackConfig.optimization = {
          ...webpackConfig.optimization,
          removeAvailableModules: false,
          removeEmptyChunks: false,
          splitChunks: false
        };
      }
      
      return webpackConfig;
    }
  },
  
  // Babel configuration
  babel: {
    plugins: [
      // Dynamic imports for code splitting
      '@babel/plugin-syntax-dynamic-import',
      
      // Production optimizations
      ...(process.env.NODE_ENV === 'production' ? [
        // Remove console.log in production
        ['transform-remove-console', { exclude: ['error', 'warn'] }]
      ] : [])
    ]
  },
  
  // ESLint configuration
  eslint: {
    enable: true,
    mode: 'extends',
    configure: {
      rules: {
        // Performance-related rules
        'react-hooks/exhaustive-deps': 'warn',
        'no-unused-vars': 'warn',
        // Reduce console noise during development and builds
        'no-console': 'off',
        // Avoid anonymous default export warning noise
        'import/no-anonymous-default-export': 'off'
      }
    }
  },
  
  // Development server configuration
  devServer: {
    port: 3000,
    open: true,
    compress: true,
    historyApiFallback: true,
    // Watch files for changes
    watchFiles: {
      paths: ['src/**/*'],
      options: {
        ignored: /node_modules/,
        aggregateTimeout: 300,
        poll: 1000
      }
    }
  }
};