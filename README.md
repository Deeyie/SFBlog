# StarFinding 微坛

![LOGO](./public/logo.png 'LOGO')

## 项目简介

StarFinding 微坛是一个基于 Vue 3 和 Element Plus 开发的现代化内容分享平台，旨在提供一个简洁优雅的个人博客与内容交流社区。通过这个平台，用户可以分享技术文章、生活随笔、相册和视频等多种形式的内容。

## 关联系统

- [StarFinding-管理后台](https://gitee.com/deeyie/starfinding-admin)
- [StarFinding-后端服务](https://gitee.com/deeyie/starpath)
- [StarFinding-微信小程序/移动端](https://gitee.com/deeyie/starfinding-mobile)

## 功能特性

### 📝 内容创作与展示

- 文章发布与阅读
- 笔记记录与分享
- 相册管理与图片浏览
- 视频上传与播放

### 🔐 用户系统

- 用户注册、登录与个人信息管理
- 安全认证与权限控制
- 个人主页定制

### 💬 社区互动

- 评论与回复功能
- 点赞互动
- 反馈机制
- 实时互动 （待上线）

### ❤ 更多功能

- 持续更新中......

### 🛠️ 技术特性

- 基于 Vue 3 Composition API 开发
- 使用 Pinia 进行状态管理
- 路由懒加载与动态导入
- 组件化设计

## 技术栈

| 类别             | 技术/框架           | 版本   | 说明                        |
| ---------------- | ------------------- | ------ | --------------------------- |
| **前端框架**     | Vue                 | 3.5.13 | 渐进式 JavaScript 框架      |
| **UI 组件库**    | Element Plus        | 2.9.4  | Vue 3 的桌面端组件库        |
| **构建工具**     | Vite                | 6.0.5  | 下一代前端构建工具          |
| **路由管理**     | Vue Router          | 4.5.0  | Vue 官方路由管理器          |
| **状态管理**     | Pinia               | 2.3.1  | Vue 官方状态管理库          |
| **HTTP 客户端**  | Axios               | 1.7.9  | 基于 Promise 的 HTTP 客户端 |
| **CSS 预处理器** | Sass                | 1.83.4 | CSS 扩展语言                |
| **代码规范**     | TypeScript          | 最新版 | 静态类型检查                |
| **图标库**       | @icon-park/vue-next | 1.4.2  | 现代图标组件库              |
| **富文本编辑器** | @wangeditor/editor  | 5.1.23 | 轻量级富文本编辑器          |
| **图表库**       | ECharts             | 5.6.0  | 数据可视化图表库            |
| **动画库**       | AOS                 | 2.3.4  | 滚动动画效果                |

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0 或 pnpm >= 7.0.0

### 安装依赖

```bash
# 使用npm
npm install

# 或使用yarn
# yarn install

# 或使用pnpm
# pnpm install
```

### 开发模式

```bash
npm run dev
```

启动后，可通过浏览器访问 `http://localhost:5173` 查看项目运行效果。

### 构建生产版本

```bash
npm run build
```

构建后的文件将生成在 `dist` 目录中，可以部署到任何静态文件服务器。

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── api/           # API接口定义
├── assets/        # 静态资源（CSS、JSON、图片等）
├── components/    # 公共组件
├── hooks/         # 自定义钩子
├── js/            # JavaScript工具函数
├── layout/        # 布局组件
├── router/        # 路由配置
│   ├── index.ts   # 路由主配置
│   └── modules/   # 路由模块化配置
├── stores/        # Pinia状态管理
├── types/         # TypeScript类型定义
├── utils/         # 工具函数
├── views/         # 页面组件
├── App.vue        # 根组件
└── main.ts        # 入口文件
```

## 环境变量配置

项目使用 `.env` 文件进行环境变量配置，主要配置项如下：

```env
VITE_WEB_NAME=StarFinding微坛           # 网站名称
VITE_WEB_ICON_URL=/favicon.svg          # 网站图标
VITE_LOGO_URL=/logo.png                 # 网站logo
VITE_BLOG_NAME=StarFinding              # 博客名称
VITE_AUTHOR_AVATAR_URL=null             # 博主头像
VITE_AUTHOR=Deeyie                      # 作者
VITE_WEB_KEYWORDS=博客，blog，Deeyie博客，星寻博客，博客论坛  # 关键词
VITE_WEB_DESCRIPTION=通过这个站点，我将分享一些技术文章，以及一些生活随笔。 # 网站描述
VITE_WEB_RUNNING_DATE=2025-07-01 00:00:00  # 网站运行时间
VITE_PLATFORM=user                      # 系统平台
```

## 开发指南

### 组件开发

- 所有组件应放在 `src/components/` 目录下
- 组件命名应遵循大驼峰命名法
- 优先使用 Composition API 开发组件

### 路由管理

- 新增页面路由应在 `src/router/modules/` 目录下创建对应的路由文件
- 路由配置应遵循 Vue Router 4 的规范
- 使用路由元信息(meta)配置页面标题、图标和权限等信息

### API 调用

- 所有 API 接口定义应放在 `src/api/` 目录下
- 使用 Axios 进行 HTTP 请求，统一处理请求和响应拦截

### 状态管理

- 使用 Pinia 进行状态管理，状态定义放在 `src/stores/` 目录下
- 合理划分状态模块，避免单一状态树过大

## 浏览器兼容性

- Chrome (推荐) >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

> 注：本项目主要针对 PC 端优化，移动端体验可能不佳

## 特别注意

部分代码并未上传，若出现保存情况，请删除关联的对应代码。

## 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

## 致谢

感谢所有为本项目做出贡献的开发者和用户！

## 联系方式

如有问题或建议，欢迎联系：

- 作者：Deeyie
- 项目名称：StarFinding 微坛

---

> 欢迎 Star ⭐️ 和 Fork 🍴 本项目！
> Made with ❤️ by Deeyie
