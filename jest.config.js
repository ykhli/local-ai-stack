/** @type {import("jest").Config} **/
module.exports = {
  projects: [
    {
      // Node.js tests (e.g., API routes, utilities)
      displayName: "Node Tests",
      testEnvironment: "node",
      setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
      roots: ["<rootDir>"],
      testMatch: [
        "**/__tests__/**/*.node.test.+(ts|tsx|js|jsx)",
        "**/?(*.)+(node.)+(spec|test).+(ts|tsx|js|jsx)",
      ],
      moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node", "mjs"],
      testPathIgnorePatterns: [
        "<rootDir>/node_modules/",
        "<rootDir>/.next/",
        "<rootDir>/src/components/.*"
      ],
      transform: {
        "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", {
          presets: [
            ["@babel/preset-env", {
              targets: { node: "current" },
              modules: "commonjs"
            }],
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-typescript"
          ],
          plugins: [
            ["@babel/plugin-transform-modules-commonjs", {
              "allowTopLevelThis": true,
              "strict": false
            }]
          ]
        }],
        "^.+\\.mjs$": ["babel-jest", {
          presets: [
            ["@babel/preset-env", {
              targets: { node: "current" },
              modules: false  // Keep ES modules as ES modules
            }],
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-typescript"
          ]
        }],
      },
      transformIgnorePatterns: [
        "/node_modules/(?!(next|@next/font|react|react-dom|react-is|scheduler|use-sync-external-store|nanoid|@xenova\\/transformers)/)",
      ],
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
        "\\.(css|less|scss|sass)$": "identity-obj-proxy",
        "^@clerk/nextjs$": "<rootDir>/__mocks__/@clerk/nextjs.ts",
      },
      testTimeout: 30000,
      // Enable support for ES modules
      modulePathIgnorePatterns: ["<rootDir>/node_modules"]
    },
    {
      // Browser/React component tests
      displayName: "React Component Tests",
      testEnvironment: "jsdom",
      setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
      roots: ["<rootDir>"],
      testMatch: [
        "**/__tests__/**/*.component.test.+(ts|tsx|js|jsx)",
        "**/?(*.)+(component.)+(spec|test).+(ts|tsx|js|jsx)",
        "**/src/components/?(*.)+(spec|test).+(ts|tsx|js|jsx)"
      ],
      moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node", "mjs"],
      testPathIgnorePatterns: [
        "<rootDir>/node_modules/",
        "<rootDir>/.next/",
      ],
      transform: {
        "^.+\\.(js|jsx|ts|tsx)$": ["babel-jest", {
          presets: [
            ["@babel/preset-env", {
              targets: { node: "current" },
              modules: "commonjs"
            }],
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-typescript"
          ],
          plugins: [
            ["@babel/plugin-transform-modules-commonjs", {
              "allowTopLevelThis": true,
              "strict": false
            }]
          ]
        }],
        "^.+\\.mjs$": ["babel-jest", {
          presets: [
            ["@babel/preset-env", {
              targets: { node: "current" },
              modules: false  // Keep ES modules as ES modules
            }],
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-typescript"
          ]
        }],
      },
      transformIgnorePatterns: [
        "/node_modules/(?!(next|@next/font|react|react-dom|react-is|scheduler|use-sync-external-store|nanoid|@xenova\\/transformers)/)",
      ],
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
        "\\.(css|less|scss|sass)$": "identity-obj-proxy",
        "^@clerk/nextjs$": "<rootDir>/__mocks__/@clerk/nextjs.ts",
      },
      testTimeout: 30000
    }
  ]
};