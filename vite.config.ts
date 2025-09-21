import { defineConfig, UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// 按需引入ElementPlus组件
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import viteCompression from 'vite-plugin-compression'
import path from 'path'


export default defineConfig(({ mode }) => {
  const config: UserConfig = {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    plugins: [
      vue(),
      viteCompression({
        verbose: true,
        disable: false,
        threshold: 10240,
        algorithm: 'gzip',
        ext: '.gz',
      }),

      AutoImport({
        // 自动导入 Element Plus 相关函数，如：ElMessage, ElMessageBox... (带样式)
        resolvers: [
          ElementPlusResolver(),

          // 自动导入图标组件
          IconsResolver({
            prefix: 'Icon',
          }),
        ],
      }),

      Components({
        resolvers: [
          // 自动导入 Element Plus 组件
          ElementPlusResolver(),

          // 自动注册图标组件
          IconsResolver({
            enabledCollections: ['ep'],
          }),
        ],
      }),

      Icons({
        autoInstall: true,
      }),

    ],
    build: {
      minify: 'terser', // 混淆器，terser构建后文件体积更小
      cssMinify: true, // 压缩css
      terserOptions: {
        compress: {
          drop_debugger: true, // 移除debugger
          drop_console: true,   // 移除 console.log
          //   pure_funcs: ['console.log'],// 排除带有特定注释的 console.log
          passes: 2, // 重复压缩次数
        },
        mangle: {
          toplevel: true, // 变量混淆
        },
        format: {
          // 保留包含特定注释的代码
          comments: /@preserve|@license|@cc_on/i,
        },
      },
      chunkSizeWarningLimit: 2000, // 超过2kb警告
      rollupOptions: {

        output: {
          // 静态资源打包做处理
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return id.toString().split('node_modules/')[1].split('/')[0].toString();
            }
          },
        },
      },
    },
  }
  // 开发环境添加 server 配置
  if (mode === 'development') {
    config.server = {
      proxy: {
        '/api': {
          // target: 'https://api.starfinding.online',
          target: 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    };
  }
  return config
})




