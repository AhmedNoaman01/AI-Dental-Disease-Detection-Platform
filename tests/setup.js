import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock URL.createObjectURL for jsdom
globalThis.URL.createObjectURL = vi.fn(() => "mocked-url");
globalThis.URL.revokeObjectURL = vi.fn();