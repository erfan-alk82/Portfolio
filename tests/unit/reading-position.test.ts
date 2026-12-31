import { describe, expect, test } from "vitest";
import { currentLandmark } from "@/lib/reading-position";

const LINE = 300;
const page = [
  { id: "about", top: -900 },
  { id: "skills", top: 250 },
  { id: "projects", top: 1200 },
];

describe("currentLandmark", () => {
  test("is the last one above the reading line", () => {
    expect(currentLandmark(page, LINE, false)).toBe("skills");
  });

  test("is null before the first one is reached", () => {
    expect(currentLandmark([{ id: "about", top: 800 }], LINE, false)).toBeNull();
    expect(currentLandmark([], LINE, false)).toBeNull();
  });

  test("is the last one at the end of the page, even when it is too short to reach the line", () => {
    expect(currentLandmark(page, LINE, true)).toBe("projects");
    expect(currentLandmark([], LINE, true)).toBeNull();
  });
});
