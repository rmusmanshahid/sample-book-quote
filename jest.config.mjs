import nextJest from "next/jest.js";

// Loads next.config.ts and sets up the SWC transform, CSS and font mocks.
const createJestConfig = nextJest({ dir: "./" });

// Screen tests (the page and ui/) run in jsdom; engine, data and API tests in node.
const screenTests = [
  "<rootDir>/src/app/page.test.tsx",
  "<rootDir>/src/ui/**/*.test.{ts,tsx}",
];

const nodeProject = {
  displayName: "node",
  testEnvironment: "node",
  testMatch: ["<rootDir>/**/*.test.{ts,tsx}"],
  testPathIgnorePatterns: ["<rootDir>/src/app/page\\.test\\.tsx$", "<rootDir>/src/ui/"],
};

const screenProject = {
  displayName: "screen",
  testEnvironment: "jsdom",
  testMatch: screenTests,
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
};

export default async function jestConfig() {
  return {
    projects: [
      await createJestConfig(nodeProject)(),
      await createJestConfig(screenProject)(),
    ],
  };
}
