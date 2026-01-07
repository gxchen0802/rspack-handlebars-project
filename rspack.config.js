/* eslint-disable ttpai/no-request-json */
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
