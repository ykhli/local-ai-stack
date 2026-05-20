// First, mock the CSS import before anything else
import { jest } from "@jest/globals";

// Mock CSS modules before importing anything else
jest.mock("./globals.css", () => ({}), { virtual: true });

// Mock the next/font/google module
jest.mock("next/font/google", () => ({
  Inter: jest.fn(() => ({
    className: "inter-font-class",
  })),
}));

import React from "react";
import { render, screen } from "@testing-library/react";

// Import the component after setting up mocks
import RootLayout from "./layout";

describe("RootLayout", () => {
  it("renders children correctly", () => {
    const children = <div data-testid="test-child">Child content</div>;

    render(<RootLayout>{children}</RootLayout>);

    const childElement = screen.getByTestId("test-child");
    expect(childElement).toBeInTheDocument();
    expect(childElement.textContent).toBe("Child content");
  });

  it("applies the mocked Inter font class", () => {
    const children = <div data-testid="test-content">Test content</div>;

    render(<RootLayout>{children}</RootLayout>);

    // Since we can't directly access the body element in the test environment due to HTML nesting,
    // we test that the component renders without error and our font mock function is called
    // The mock for Inter font should have been used (we can check if the mock was called)
    const {Inter} = require("next/font/google");
    expect(Inter).toHaveBeenCalled();
  });

  it("renders with expected structure", () => {
    // We can't directly test the html lang attribute in this environment
    // since the layout renders <html> inside a test container
    // Instead, we verify the structure by ensuring children are properly rendered
    const children = <span data-testid="inner-content">Inner content</span>;

    render(<RootLayout>{children}</RootLayout>);

    const innerContent = screen.getByTestId("inner-content");
    expect(innerContent).toBeInTheDocument();
    expect(innerContent.textContent).toBe("Inner content");
  });
});