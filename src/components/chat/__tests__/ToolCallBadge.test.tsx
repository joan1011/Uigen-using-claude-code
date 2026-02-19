import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolLabel, ToolCallBadge } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

// --- getToolLabel pure unit tests ---

test("getToolLabel returns 'Creating /App.jsx' for str_replace_editor create", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating /App.jsx");
});

test("getToolLabel returns 'Editing /App.jsx' for str_replace_editor str_replace", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/App.jsx" })).toBe("Editing /App.jsx");
});

test("getToolLabel returns 'Editing /App.jsx' for str_replace_editor insert", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/App.jsx" })).toBe("Editing /App.jsx");
});

test("getToolLabel returns 'Reading /App.jsx' for str_replace_editor view", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Reading /App.jsx");
});

test("getToolLabel returns 'Undoing edit on /App.jsx' for str_replace_editor undo_edit", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit on /App.jsx");
});

test("getToolLabel returns 'Renaming /App.jsx' for file_manager rename", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/App.jsx" })).toBe("Renaming /App.jsx");
});

test("getToolLabel returns 'Deleting /App.jsx' for file_manager delete", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/App.jsx" })).toBe("Deleting /App.jsx");
});

// --- getToolLabel fallbacks ---

test("getToolLabel falls back to toolName for unknown tool", () => {
  expect(getToolLabel("unknown_tool", { command: "create", path: "/App.jsx" })).toBe("unknown_tool");
});

test("getToolLabel falls back to toolName for unknown command", () => {
  expect(getToolLabel("str_replace_editor", { command: "unknown_cmd", path: "/App.jsx" })).toBe("str_replace_editor");
});

test("getToolLabel uses empty string for missing path", () => {
  expect(getToolLabel("str_replace_editor", { command: "create" })).toBe("Creating ");
});

test("getToolLabel uses empty string for non-string path", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: 42 })).toBe("Creating ");
});

test("getToolLabel falls back to toolName for empty args", () => {
  expect(getToolLabel("str_replace_editor", {})).toBe("str_replace_editor");
});

// --- ToolCallBadge rendering tests ---

test("ToolCallBadge shows spinner when state is 'call'", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  // Green dot should not be present
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeNull();
});

test("ToolCallBadge shows spinner when state is 'partial-call'", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "partial-call",
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeNull();
});

test("ToolCallBadge shows green dot when state is 'result' with truthy result", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: "Success",
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeDefined();
});

test("ToolCallBadge shows spinner when state is 'result' but result is null", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: null,
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeNull();
});

test("ToolCallBadge shows spinner when state is 'result' but result is undefined", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: undefined,
      }}
    />
  );

  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeNull();
});

test("ToolCallBadge renders correctly for file_manager delete", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "2",
        toolName: "file_manager",
        args: { command: "delete", path: "/old.jsx" },
        state: "result",
        result: "ok",
      }}
    />
  );

  expect(screen.getByText("Deleting /old.jsx")).toBeDefined();
  const greenDot = document.querySelector(".bg-emerald-500");
  expect(greenDot).toBeDefined();
});

test("ToolCallBadge renders correctly for file_manager rename", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "3",
        toolName: "file_manager",
        args: { command: "rename", path: "/old.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Renaming /old.jsx")).toBeDefined();
});

test("ToolCallBadge renders fallback label for unknown tool", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "4",
        toolName: "some_unknown_tool",
        args: {},
        state: "call",
      }}
    />
  );

  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

test("ToolCallBadge container has correct CSS classes", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "5",
        toolName: "str_replace_editor",
        args: { command: "view", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  const badge = container.firstChild as HTMLElement;
  expect(badge.className).toContain("inline-flex");
  expect(badge.className).toContain("items-center");
  expect(badge.className).toContain("bg-neutral-50");
  expect(badge.className).toContain("rounded-lg");
  expect(badge.className).toContain("font-mono");
  expect(badge.className).toContain("border-neutral-200");
});

test("ToolCallBadge span has correct CSS class", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "6",
        toolName: "str_replace_editor",
        args: { command: "view", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  const span = screen.getByText("Reading /App.jsx");
  expect(span.className).toContain("text-neutral-700");
});
