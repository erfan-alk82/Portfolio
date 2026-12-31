/**
 * Which part of the page the visitor is reading. Next keeps previous pages in the
 * document, hidden and with the same ids, so only elements that are laid out count.
 */

/** Share of the window height an element's top must pass to count as "current". */
const READING_LINE = 0.35;
/** Fractional scroll positions can stop just short of the end. */
const END_TOLERANCE_PX = 2;

export interface Landmark {
  id: string;
  /** Distance from the top of the window. */
  top: number;
}

/** The last landmark above the reading line; at the end of the page, the last one of all. */
export function currentLandmark(landmarks: readonly Landmark[], line: number, atEnd: boolean): string | null {
  if (atEnd) return landmarks.at(-1)?.id ?? null;
  return landmarks.findLast(({ top }) => top <= line)?.id ?? null;
}

/** The id being read among the elements that match, in document order. */
export function idInView(selector: string): string | null {
  const landmarks = [...document.querySelectorAll<HTMLElement>(selector)]
    .filter((element) => element.getClientRects().length > 0)
    .map((element) => ({ id: element.id, top: element.getBoundingClientRect().top }));
  const { scrollHeight } = document.documentElement;
  const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - END_TOLERANCE_PX;
  return currentLandmark(landmarks, window.innerHeight * READING_LINE, atEnd);
}
