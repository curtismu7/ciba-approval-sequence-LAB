import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import DiagramReel from "./DiagramReel.jsx";

describe("sequence detail semantics", () => {
  test("details and their standards use sequential headings under the page h1", () => {
    const stepper = { step: 0, active: true, paused: true, goTo: () => {} };
    render(<DiagramReel
      steps={[{ n: 1, title: "User → Agent", label: "booking", lines: [{ who: "Request", text: "POST /bookings" }], refs: [{ id: "RFC 6750", title: "Bearer Usage", kind: "rfc" }] }]}
      stepper={stepper}
      follow
    />);

    fireEvent.click(screen.getByRole("button", { name: "Close details" }));
    fireEvent.click(screen.getByRole("button", { name: "1 User → Agent booking" }));
    expect(screen.getByRole("heading", { level: 2, name: "User → Agent" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Standards behind this step" })).toBeInTheDocument();
  });
});
