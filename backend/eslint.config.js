const js = require('@eslint/js');

module.exports = [
    js.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'commonjs',
            globals: {
                console: 'readonly',
                process: 'readonly',
                Buffer: 'readonly',
                __dirname: 'readonly',
                __filename: 'readonly',
                require: 'readonly',
                module: 'readonly',
                exports: 'readonly',
                global: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                URLSearchParams: 'readonly',
                URL: 'readonly',
            },
        },
        rules: {
            // Disable some rules that are too strict for Node.js
            'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
            'no-console': 'off',
        },
    },
    {
        files: ['**/*.test.js'],
        languageOptions: {
            globals: {
                beforeAll: 'readonly',
                afterAll: 'readonly',
                beforeEach: 'readonly',
                afterEach: 'readonly',
                describe: 'readonly',
                it: 'readonly',
                test: 'readonly',
                expect: 'readonly',
                jest: 'readonly',
            },
        },
    },
    {
        files: ['scripts/**/*.js', 'bin/**/*.js'],
        rules: {
            'no-process-exit': 'off',
        },
    },
];

// Ignore patterns migrated from .eslintignore
module.exports.ignores = [
    'node_modules/',
    '*.log',
    '.env',
    '.env.local',
    '.env.*.local',
    'coverage/',
    '.nyc_output/',
    'dist/',
    'build/',
];
