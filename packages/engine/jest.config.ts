
process.env.NT_EXECUTION_MODE = 'UNSANDBOXED'
process.env.NT_BASE_CODE_DIRECTORY = 'packages/engine/test/resources/codes'
process.env.NT_TEST_MODE = 'true'
process.env.NT_DEV_PIECES = 'http,data-mapper,approval,webhook'

/* eslint-disable */
export default {
  displayName: 'engine',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
      },
    ],
  },
  transformIgnorePatterns: ["node_modules/(?!string\-replace\-async)"],
  moduleFileExtensions: ['ts', 'js', 'html', 'node'],
  coverageDirectory: '../../coverage/packages/engine',
  testTimeout: 20000,
};
