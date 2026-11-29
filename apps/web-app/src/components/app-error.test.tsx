import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { AppError } from "./app-error";

test("explains the error and offers a way back", () => {
  render(<AppError error={new Error("Boom")} reset={() => {}} />);

  expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
  expect(screen.getByText("Boom")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Start fresh" })).toBeInTheDocument();
});
