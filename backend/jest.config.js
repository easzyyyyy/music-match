module.exports = {
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
    },
    testEnvironment: 'node',
    collectCoverageFrom: [
        'app.js',
        'lib/**/*.js',
        'middleware/**/*.js',
        'models/**/*.js',
        'routes/**/*.js',
        '!**/node_modules/**',
        '!**/coverage/**',
        '!**/tests/**',
        '!lib/mocks/**',
        '!scripts/**',
        '!bin/**',
    ],
    coverageThreshold: {
        // TODO: Increase coverage thresholds
        global: {
            branches: 10,
            functions: 10,
            lines: 10,
            statements: 10,
        },
    },
    coverageReporters: ['text', 'lcov', 'json', 'html'],
};
