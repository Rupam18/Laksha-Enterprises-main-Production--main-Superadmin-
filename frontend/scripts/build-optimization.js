#!/usr/bin/env node

/**
 * Build Optimization Script
 * Handles various build optimizations and analysis
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const BUILD_DIR = path.join(__dirname, '../build');
const ANALYSIS_DIR = path.join(__dirname, '../analysis');

/**
 * Ensure directory exists
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Get file size in bytes
 */
function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return 0;
  }
}

/**
 * Format bytes to human readable format
 */
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Analyze bundle sizes
 */
function analyzeBundleSizes() {
  console.log('📊 Analyzing bundle sizes...');
  
  if (!fs.existsSync(BUILD_DIR)) {
    console.error('❌ Build directory not found. Run build first.');
    return;
  }
  
  const staticDir = path.join(BUILD_DIR, 'static');
  const analysis = {
    timestamp: new Date().toISOString(),
    totalSize: 0,
    files: {
      js: [],
      css: [],
      media: []
    }
  };
  
  // Analyze JavaScript files
  const jsDir = path.join(staticDir, 'js');
  if (fs.existsSync(jsDir)) {
    const jsFiles = fs.readdirSync(jsDir).filter(file => file.endsWith('.js'));
    
    jsFiles.forEach(file => {
      const filePath = path.join(jsDir, file);
      const size = getFileSize(filePath);
      
      analysis.files.js.push({
        name: file,
        size,
        sizeFormatted: formatBytes(size)
      });
      
      analysis.totalSize += size;
    });
  }
  
  // Analyze CSS files
  const cssDir = path.join(staticDir, 'css');
  if (fs.existsSync(cssDir)) {
    const cssFiles = fs.readdirSync(cssDir).filter(file => file.endsWith('.css'));
    
    cssFiles.forEach(file => {
      const filePath = path.join(cssDir, file);
      const size = getFileSize(filePath);
      
      analysis.files.css.push({
        name: file,
        size,
        sizeFormatted: formatBytes(size)
      });
      
      analysis.totalSize += size;
    });
  }
  
  // Analyze media files
  const mediaDir = path.join(staticDir, 'media');
  if (fs.existsSync(mediaDir)) {
    const mediaFiles = fs.readdirSync(mediaDir);
    
    mediaFiles.forEach(file => {
      const filePath = path.join(mediaDir, file);
      const size = getFileSize(filePath);
      
      analysis.files.media.push({
        name: file,
        size,
        sizeFormatted: formatBytes(size)
      });
      
      analysis.totalSize += size;
    });
  }
  
  // Sort files by size (largest first)
  Object.keys(analysis.files).forEach(type => {
    analysis.files[type].sort((a, b) => b.size - a.size);
  });
  
  // Save analysis
  ensureDir(ANALYSIS_DIR);
  const analysisFile = path.join(ANALYSIS_DIR, 'bundle-analysis.json');
  fs.writeFileSync(analysisFile, JSON.stringify(analysis, null, 2));
  
  // Print summary
  console.log('📦 Bundle Analysis Summary:');
  console.log(`   Total Size: ${formatBytes(analysis.totalSize)}`);
  console.log(`   JavaScript: ${analysis.files.js.length} files`);
  console.log(`   CSS: ${analysis.files.css.length} files`);
  console.log(`   Media: ${analysis.files.media.length} files`);
  
  // Show largest files
  console.log('\\n🔍 Largest Files:');
  const allFiles = [
    ...analysis.files.js.map(f => ({ ...f, type: 'JS' })),
    ...analysis.files.css.map(f => ({ ...f, type: 'CSS' })),
    ...analysis.files.media.map(f => ({ ...f, type: 'Media' }))
  ].sort((a, b) => b.size - a.size).slice(0, 10);
  
  allFiles.forEach((file, index) => {
    console.log(`   ${index + 1}. ${file.name} (${file.type}) - ${file.sizeFormatted}`);
  });
  
  // Check for optimization opportunities
  console.log('\\n💡 Optimization Recommendations:');
  
  const largeJSFiles = analysis.files.js.filter(f => f.size > 500 * 1024); // > 500KB
  if (largeJSFiles.length > 0) {
    console.log(`   ⚠️  ${largeJSFiles.length} JavaScript files are larger than 500KB`);
    console.log('      Consider code splitting or lazy loading');
  }
  
  const totalJSSize = analysis.files.js.reduce((sum, f) => sum + f.size, 0);
  if (totalJSSize > 2 * 1024 * 1024) { // > 2MB
    console.log('   ⚠️  Total JavaScript size is larger than 2MB');
    console.log('      Consider removing unused dependencies');
  }
  
  const uncompressedFiles = [...analysis.files.js, ...analysis.files.css]
    .filter(f => !f.name.includes('.gz'));
  if (uncompressedFiles.length > 0) {
    console.log('   💡 Enable gzip compression for better performance');
  }
  
  console.log(`\\n📄 Full analysis saved to: ${analysisFile}`);
}

/**
 * Generate bundle report
 */
function generateBundleReport() {
  console.log('📈 Generating bundle report...');
  
  try {
    // Run webpack-bundle-analyzer
    process.env.ANALYZE_BUNDLE = 'true';
    execSync('npm run build', { stdio: 'inherit' });
    
    console.log('✅ Bundle report generated at build/bundle-report.html');
  } catch (error) {
    console.error('❌ Failed to generate bundle report:', error.message);
  }
}

/**
 * Optimize images
 */
function optimizeImages() {
  console.log('🖼️  Optimizing images...');
  
  const imagesDir = path.join(__dirname, '../src/assets/images');
  
  if (!fs.existsSync(imagesDir)) {
    console.log('   No images directory found, skipping optimization');
    return;
  }
  
  try {
    // Install imagemin if not available
    try {
      require('imagemin');
    } catch (error) {
      console.log('   Installing imagemin...');
      execSync('npm install --save-dev imagemin imagemin-mozjpeg imagemin-pngquant imagemin-svgo', 
        { stdio: 'inherit' });
    }
    
    const imagemin = require('imagemin');
    const imageminMozjpeg = require('imagemin-mozjpeg');
    const imageminPngquant = require('imagemin-pngquant');
    const imageminSvgo = require('imagemin-svgo');
    
    const optimizedDir = path.join(imagesDir, 'optimized');
    ensureDir(optimizedDir);
    
    imagemin([path.join(imagesDir, '*.{jpg,jpeg,png,svg}')], {
      destination: optimizedDir,
      plugins: [
        imageminMozjpeg({ quality: 80 }),
        imageminPngquant({ quality: [0.6, 0.8] }),
        imageminSvgo({
          plugins: [
            { removeViewBox: false },
            { cleanupIDs: false }
          ]
        })
      ]
    }).then(files => {
      console.log(`   ✅ Optimized ${files.length} images`);
      
      // Calculate savings
      let originalSize = 0;
      let optimizedSize = 0;
      
      files.forEach(file => {
        const originalPath = file.sourcePath;
        const optimizedPath = file.destinationPath;
        
        originalSize += getFileSize(originalPath);
        optimizedSize += getFileSize(optimizedPath);
      });
      
      const savings = originalSize - optimizedSize;
      const savingsPercent = ((savings / originalSize) * 100).toFixed(1);
      
      console.log(`   💾 Saved ${formatBytes(savings)} (${savingsPercent}%)`);
    });
    
  } catch (error) {
    console.error('❌ Image optimization failed:', error.message);
  }
}

/**
 * Check for unused dependencies
 */
function checkUnusedDependencies() {
  console.log('🔍 Checking for unused dependencies...');
  
  try {
    // Install depcheck if not available
    try {
      require('depcheck');
    } catch (error) {
      console.log('   Installing depcheck...');
      execSync('npm install --save-dev depcheck', { stdio: 'inherit' });
    }
    
    const depcheck = require('depcheck');
    const packageJson = require('../package.json');
    
    const options = {
      ignoreBinPackage: false,
      skipMissing: false,
      ignorePatterns: [
        'build',
        'public',
        'analysis'
      ]
    };
    
    depcheck(path.join(__dirname, '..'), options, (unused) => {
      const unusedDeps = unused.dependencies;
      const unusedDevDeps = unused.devDependencies;
      
      if (unusedDeps.length === 0 && unusedDevDeps.length === 0) {
        console.log('   ✅ No unused dependencies found');
        return;
      }
      
      if (unusedDeps.length > 0) {
        console.log('   ⚠️  Unused dependencies:');
        unusedDeps.forEach(dep => console.log(`      - ${dep}`));
      }
      
      if (unusedDevDeps.length > 0) {
        console.log('   ⚠️  Unused dev dependencies:');
        unusedDevDeps.forEach(dep => console.log(`      - ${dep}`));
      }
      
      console.log('\\n   💡 Run: npm uninstall <package-name> to remove unused packages');
    });
    
  } catch (error) {
    console.error('❌ Dependency check failed:', error.message);
  }
}

/**
 * Performance audit
 */
function performanceAudit() {
  console.log('🚀 Running performance audit...');
  
  if (!fs.existsSync(BUILD_DIR)) {
    console.error('❌ Build directory not found. Run build first.');
    return;
  }
  
  try {
    // Install lighthouse if not available
    try {
      require('lighthouse');
    } catch (error) {
      console.log('   Installing lighthouse...');
      execSync('npm install --save-dev lighthouse', { stdio: 'inherit' });
    }
    
    // Run lighthouse audit (requires a running server)
    console.log('   💡 To run Lighthouse audit:');
    console.log('   1. Start your production server: npm run serve');
    console.log('   2. Run: npx lighthouse http://localhost:5000 --output=html --output-path=./analysis/lighthouse-report.html');
    
  } catch (error) {
    console.error('❌ Performance audit setup failed:', error.message);
  }
}

/**
 * Main function
 */
function main() {
  const command = process.argv[2];
  
  console.log('🔧 Build Optimization Tool\\n');
  
  switch (command) {
    case 'analyze':
      analyzeBundleSizes();
      break;
    case 'report':
      generateBundleReport();
      break;
    case 'images':
      optimizeImages();
      break;
    case 'deps':
      checkUnusedDependencies();
      break;
    case 'audit':
      performanceAudit();
      break;
    case 'all':
      analyzeBundleSizes();
      checkUnusedDependencies();
      optimizeImages();
      performanceAudit();
      break;
    default:
      console.log('Usage: node build-optimization.js <command>');
      console.log('');
      console.log('Commands:');
      console.log('  analyze  - Analyze bundle sizes');
      console.log('  report   - Generate bundle report');
      console.log('  images   - Optimize images');
      console.log('  deps     - Check unused dependencies');
      console.log('  audit    - Performance audit setup');
      console.log('  all      - Run all optimizations');
      break;
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  analyzeBundleSizes,
  generateBundleReport,
  optimizeImages,
  checkUnusedDependencies,
  performanceAudit
};