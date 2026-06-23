const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const path = require('path');

const mode = process.env.NODE_ENV || 'development';
const prod = mode === 'production';

module.exports = {
	entry: {
		'build/bundle': ['./src/main.js']
	},
	resolve: {
		// alias: {
		// 	svelte: path.resolve('node_modules', 'svelte/src/runtime')
		// },
		extensions: ['.mjs', '.js', '.svelte'],
		mainFields: ['svelte', 'browser', 'module', 'main'],
		conditionNames: ['svelte', 'browser', '...'], // added the '...' condition so that imports from three.js work
	},
	output: {
		path: path.join(__dirname, '/public'),
		filename: '[name].js',
		chunkFilename: '[name].[id].js'
	},
	module: {
		rules: [
			// Emilie: this rule didn't work anymore for Svelte 5, so I replaced with the one below
			// {
			// 	test: /\.svelte/,
			// 	use: {
			// 		loader: 'svelte-loader',
			// 		options: {
			// 			compilerOptions: {
			// 				dev: !prod
			// 			},
			// 			emitCss: prod,
			// 			hotReload: !prod
			// 		}
			// 	}
			// },
			{
			// Svelte 5+: from https://github.com/sveltejs/svelte-loader
			test: /\.(svelte|svelte\.js)$/,
				// Svelte 3 or 4:
				// test: /\.svelte$/,
				// In case you write Svelte in HTML (not recommended since Svelte 3):
				// test: /\.(html|svelte)$/,
				use: 'svelte-loader'
			},
			{
				test: /\.css$/,
				use: [
					MiniCssExtractPlugin.loader,
					'css-loader'
				]
			},
			{
				test: /\.(glsl|vs|fs|vert|frag)$/,
				exclude: /node_modules/,
				use: [
				  'raw-loader',
				  'glslify-loader'
				]
			},
			{
				test: /\.svg$/,
				exclude: /node_modules/,
				use: [
				  'raw-loader'
				]
			}
		]
	},
	mode,
	plugins: [
		new MiniCssExtractPlugin({
			filename: '[name].css'
		})
	],
	devtool: prod ? false : 'source-map',
	devServer: {
		hot: true,
		static: {
			directory: path.join(__dirname, 'public'),
		},
	}
};