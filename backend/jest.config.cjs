
module.exports = {
  testEnvironment: "node",

  roots: ["<rootDir>/tests"],

  testMatch: ["**/*.test.js"],

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js",
    "!src/config/**"
  ],

  coverageDirectory: "coverage",

  clearMocks: true,

  testTimeout: 30000,

  verbose: true,

  transform: {}
};
