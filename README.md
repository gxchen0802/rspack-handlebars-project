
- System：MacOs Ventura 13.4
- CPU： arm64 Apple M2 Pro
- npmPackages：
    - "@rspack/cli": "~1.7.1",
    - "@rspack/core": "~1.7.1",
    - "handlebars": "~4.7.8",
    - "handlebars-loader": "~1.7.3",
    - "html-webpack-plugin": "~5.6.5",

---

结合 `html-webpack-plugin` 使用的 Rspack 配置示例，通过该插件自动生成 HTML 文件，又要让 Handlebars 模板中 `{{> partialName}}` 引入 partial 模板的语法无法生效，报错如下

```text
ERROR in × Template execution failed: Error: The partial meta could not be compiled when running in runtime-only mode

ERROR in × Error: The partial meta could not be compiled when running in runtime-only mode
│
│ - index.hbs:1044 Object.invokePartialWrapper [as invokePartial]
│ /Users/website/rspack-test/src/index.hbs:1044:13
│
│ - index.hbs:1484 Object.main
│ /Users/website/rspack-test/src/index.hbs:1484:28
│
│ - index.hbs:1148 main
│ /Users/website/rspack-test/src/index.hbs:1148:32
│
│ - index.hbs:1152 ret
│ /Users/website/rspack-test/src/index.hbs:1152:12
│
│ - index.js:791
│ [rspack-test]/[html-webpack-plugin]/index.js:791:16
│
│ - async Promise.all
```

### 实现步骤与完整配置
#### 步骤 1：安装所有依赖
```bash
# 核心依赖：Handlebars + 加载器 + HTML 插件
npm install @rspack/cli @rspack/core handlebars handlebars-loader html-webpack-plugin --save-dev
```

#### 步骤 2：推荐的项目目录结构
```
rspack-test-project/
├── handlebars/
│   └──  meta.hbs
├── src/
│   ├── index.hbs          # 主 Handlebars 模板（供 html-webpack-plugin 使用）
│   └── index.js           # 项目入口 JS（可空，也可写业务逻辑）
├── rspack.config.js       # 核心配置文件
└── package.json
```

#### 步骤 3：完整的 rspack.config.js 配置
```javascript
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const distPath = path.resolve(__dirname, 'dist');

module.exports = {
    cache: false,
    mode: 'development',
    devtool: 'source-map',
    entry: {
        index: ['./src/index.js']
    },
    output: {
        path: distPath,
        publicPath: '/dist/',
        filename: 'js/[name].js'
    },
    resolve: {
        extensions: ['.js',   '.hbs', '.*'],
        alias: {
            handlebars: path.resolve(__dirname, 'handlebars'),
            src: path.resolve(__dirname, 'src')
        },
        fallback: { crypto: false }
    },
    module: {
        rules: [
            {
                test: /\.(j|t)sx?$/,
                exclude: /(node_modules|plugins)/,
                use: [{  loader: 'builtin:swc-loader' }]
            },
            {
                test: /\.hbs$/,
                exclude: /node_modules/,
                use: [
                    {
                        loader: 'handlebars-loader',
                        options: {
                            // 核心：指定 partial 模板的查找目录（支持数组）
                            partialDirs: [
                                path.resolve(__dirname, 'handlebars'),
                                path.resolve(__dirname, 'src')
                            ]
                        }
                    }
                ]
            }
        ]
    },
    plugins: [
        // 生成HTMl插件配置
        new HtmlWebpackPlugin({
            filename: 'html/index.html',
            template: './src/index.hbs',
            templateParameters: {
                title: 'Rspack + Handlebars + HTML插件',
                container: 'respack-demo-container'
            },
            inject: 'body',
            chunks: ['index'],
            minify: false
        })
    ],
    stats: 'normal'
};

```

#### 步骤 4：模板示例（验证 partial 语法）
1. `src/handlebars/meta.hbs`（partial 模板，可使用全局数据）：
```handlebars
<meta charset="utf-8" />
<meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
<meta name="renderer" content="webkit|ie-comp|ie-stand" />
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="format-detection" content="telphone=no, email=no" />
<meta name="HandheldFriendly" content="true" />
<meta name="MobileOptimized" content="320" />
<meta name="screen-orientation" content="portrait" />
<meta name="x5-orientation" content="portrait" />
<meta name="full-screen" content="yes" />
<meta name="x5-fullscreen" content="true" />
<meta name="browsermode" content="application" />
<meta name="x5-page-mode" content="app" />
<meta name="msapplication-tap-highlight" content="no" />
<meta name="robots" content="index,follow" />
<meta http-equiv="pragma" content="no-cache" />
<meta http-equiv="cache-control" content="no-cache" />
<meta http-equiv="expires" content="0" />
<meta name="author" content="test" />
```

2.  `src/index.hbs`（主模板，使用 `{{> partialName}}` 引入 partial）：
```handlebars
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    {{> meta}}
    <title>{{ title }}</title>
</head>
<body>
    <div id="root" class="container">{{container}}</div>
</body>

</html>
```

4. `src/index.js`（入口 JS，可空，也可添加业务逻辑）：
```javascript
// 可选：添加前端业务逻辑
console.log('页面加载完成，支持 Handlebars partial 语法！');
```

#### 步骤 5：运行验证
1. 在 `package.json` 中添加构建脚本：
```json
{
    "author": "gxchen",
    "description": "rspack test project",
    "devDependencies": {
        "@rspack/cli": "~1.7.1",
        "@rspack/core": "~1.7.1",
        "handlebars": "~4.7.8",
        "handlebars-loader": "~1.7.3",
        "html-webpack-plugin": "~5.6.5",
        "prettier": "~3.7.4"
    },
    "license": "ISC",
    "main": "app.js",
    "name": "rspack-test",
    "private": true,
    "scripts": {
        "start": "npm run build",
        "build": "rspack build"
    },
    "version": "1.0.0"
}
```

2. 执行构建命令：
```bash
npm run build
```