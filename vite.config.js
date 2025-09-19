// ===== 导入模块 =====
import { fileURLToPath, URL } from 'node:url' // Node.js URL 工具，用于路径解析
import { defineConfig } from 'vite' // Vite 配置定义函数
import vue from '@vitejs/plugin-vue' // Vue 3 支持插件
import { resolve } from 'path' // Node.js 路径工具
import fs from 'fs' // Node.js 文件系统模块

// ===== CSS 压缩方法 =====
// 功能：压缩 CSS 代码，移除注释和多余空白
function compressCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '') // 移除 CSS 注释 /* ... */
    .replace(/\s+/g, ' ') // 将多个空白字符压缩为单个空格
    .replace(/;\s*}/g, '}') // 移除大括号前的多余分号
    .replace(/\s*{\s*/g, '{') // 移除大括号周围的空白
    .replace(/;\s*/g, ';') // 移除分号后的空白
    .trim() // 移除首尾空白
}

// ===== 生成内联 CSS 代码 =====
// 功能：生成将 CSS 注入到页面的 JavaScript 代码
// 原理：创建 <style> 标签并插入到 <head> 中
function generateInlineCssCode(css) {
  return `(function(){if(typeof document!=='undefined'&&!document.getElementById('vite-inline-css')){const s=document.createElement('style');s.id='vite-inline-css';s.textContent=${JSON.stringify(css)};document.head.appendChild(s);}})();`
}

// ===== 处理 HTML 文件 =====
// 功能：遍历所有 HTML 文件并进行压缩和哈希处理
function processHtmlFiles(bundle, buildHash) {
  // 筛选出所有 .html 文件
  const htmlFiles = Object.keys(bundle).filter(fileName => fileName.endsWith('.html'))

  // 逐个处理 HTML 文件
  htmlFiles.forEach(htmlFile => {
    const htmlBundle = bundle[htmlFile]
    // 确保是资源文件且内容为字符串
    if (htmlBundle?.type === 'asset' && typeof htmlBundle.source === 'string') {
      // 压缩 HTML 并添加哈希参数
      htmlBundle.source = compressHtml(htmlBundle.source, buildHash)
    }
  })
}

// ===== HTML 压缩方法 =====
// 功能：压缩 HTML 代码并为 JS 文件添加版本哈希参数
function compressHtml(html, buildHash) {
  return html
    .replace(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi, '') // 移除 CSS 链接标签（因为 CSS 已内联）
    .replace(/<!--[\s\S]*?-->/g, '') // 移除 HTML 注释
    // 为 JS 文件添加版本哈希参数，支持绝对路径(/assets/)和相对路径(assets/)
    .replace(/(<script[^>]*src=["'])(\/assets\/index\.js|assets\/index\.js)(["'][^>]*>)/gi, `$1$2?v=${buildHash}$3`)
    .replace(/\s+/g, ' ') // 将多个空白字符压缩为单个空格
    .replace(/>\s+</g, '><') // 移除标签之间的空白
    .replace(/\s+>/g, '>') // 移除标签前的空白
    .replace(/\s+\/>/g, '/>') // 移除自闭合标签前的空白
    .trim() // 移除首尾空白
}

// ===== 清理残留的 CSS 文件 =====
// 功能：删除构建后残留的独立 CSS 文件（因为已内联到 JS 中）
function cleanupCssFiles(outDir) {
  const cssDir = resolve(outDir, 'css') // CSS 目录路径
  const assetsDir = resolve(outDir, 'assets') // 资源目录路径

  // 删除整个 CSS 目录（如果存在）
  if (fs.existsSync(cssDir)) {
    fs.rmSync(cssDir, { recursive: true, force: true })
  }

  // 删除 assets 目录中的独立 CSS 文件
  if (fs.existsSync(assetsDir)) {
    const files = fs.readdirSync(assetsDir) // 读取目录中的所有文件
    files.forEach(file => {
      if (file.endsWith('.css')) { // 如果是 CSS 文件
        fs.unlinkSync(resolve(assetsDir, file)) // 删除该文件
      }
    })
  }
}

// ===== CSS 内联插件 =====
/**
 * 功能：将所有 CSS 文件内联到 JS 文件中，减少 HTTP 请求
 * 时机：仅在生产构建时运行
 * 执行顺序：在其他插件之后执行（post）
 */
function inlineCssPlugin() {
  let cssContent = '' // 存储合并后的 CSS 内容
  let buildHash = '' // 构建哈希值，用于缓存控制

  return {
    name: 'inline-css-plugin', // 插件名称
    apply: 'build', // 仅在构建时应用
    enforce: 'post', // 在其他插件处理完成后执行

    // ===== 生成打包文件时的处理 =====
    generateBundle(_, bundle) {
      try {
        // 生成构建哈希值（基于当前时间戳，转为36进制）
        buildHash = Date.now().toString(36)

        // 收集所有 CSS 文件
        const cssFiles = Object.keys(bundle).filter(fileName => fileName.endsWith('.css'))

        // 如果没有 CSS 文件，仍需处理 HTML 添加哈希参数
        if (cssFiles.length === 0) {
          processHtmlFiles(bundle, buildHash)
          return
        }

        // 合并所有 CSS 文件的内容
        cssFiles.forEach(cssFile => {
          const cssBundle = bundle[cssFile]
          if (cssBundle?.type === 'asset' && typeof cssBundle.source === 'string') {
            cssContent += cssBundle.source // 累加 CSS 内容
            delete bundle[cssFile] // 删除独立的 CSS 文件
          }
        })

        // 如果没有有效的 CSS 内容，仍需处理 HTML
        if (!cssContent) {
          processHtmlFiles(bundle, buildHash)
          return
        }

        // 压缩合并后的 CSS 内容
        const compressedCss = compressCss(cssContent)

        // 找到主入口 JS 文件
        const entryFile = Object.keys(bundle).find(fileName =>
          bundle[fileName]?.isEntry && fileName.endsWith('.js')
        )

        // 将压缩后的 CSS 内联到主 JS 文件开头
        if (entryFile && bundle[entryFile]?.type === 'chunk') {
          const inlineCssCode = generateInlineCssCode(compressedCss)
          bundle[entryFile].code = inlineCssCode + bundle[entryFile].code
        }

        // 处理 HTML 文件，添加哈希参数
        processHtmlFiles(bundle, buildHash)
      } catch (error) {
        console.warn('CSS 内联插件警告:', error.message)
      }
    },

    // ===== 构建完成后的清理工作 =====
    writeBundle(options) {
      try {
        // 清理残留的独立 CSS 文件
        cleanupCssFiles(options.dir || 'dist')
      } catch (error) {
        console.warn('清理 CSS 文件时出现警告:', error.message)
      }
    }
  }
}

// ===== 主配置导出 =====
export default defineConfig(({ command }) => {
  // 判断是否为生产构建
  const isProduction = command === 'build'

  return {
    // ===== 插件配置 =====
    plugins: [
      // Vue 3 支持插件
      vue({
        template: {
          compilerOptions: {
            comments: !isProduction // 生产环境移除模板注释
          }
        }
      }),
      // CSS 内联插件（仅生产环境）
      ...(isProduction ? [inlineCssPlugin()] : [])
    ],

    // ===== 路径解析配置 =====
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)) // 设置 @ 为 src 目录的别名
      }
    },

    // ===== 开发服务器配置 =====
    server: {
      port: 5174, // 开发服务器端口
      proxy: {
        // API 代理配置：将 /api 请求代理到后端服务器
        '/api': {
          target: '', // 代理目标服务器
          changeOrigin: true, // 改变请求头中的 origin
          rewrite: (path) => path.replace(/^\/api/, '') // 重写路径，移除 /api 前缀
        }
      }
    },
    // ===== 构建配置 =====
    build: {
      // 基础输出配置
      outDir: 'dist', // 构建输出目录

      // 代码压缩配置（仅生产环境）
      minify: isProduction ? 'terser' : false,
      terserOptions: isProduction ? {
        compress: {
          drop_console: true, // 移除 console 语句
          drop_debugger: true // 移除 debugger 语句
        }
      } : {},

      // CSS 配置
      cssCodeSplit: false, // 禁用 CSS 代码分割（因为要内联）

      // Rollup 打包配置
      rollupOptions: {
        output: {
          // 强制单文件打包
          manualChunks: undefined, // 禁用代码分割
          inlineDynamicImports: true, // 内联动态导入
          entryFileNames: 'assets/index.js' // 固定主文件名
        }
      }
    }
  }
})
