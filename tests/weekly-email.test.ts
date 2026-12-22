import { describe, expect, test } from "vitest";
import { render } from "../supabase/functions/weekly-email/render";

const base = {
  id: "u1",
  email: "a@x.com",
  name: "Asha <Rao>",
  token: "00000000-0000-4000-8000-000000000000",
  week: "2026-12-21",
  daysActive: 3,
  chapters: 2,
  due: 5,
  rounds: [{ company: "Google", name: "DSA round", at: "2026-12-24T10:30" }],
  classes: [{ title: "Closures", group: "Club", at: "2026-12-23T14:30:00+00:00" }],
  interviewIn: 10,
};

describe("weekly email", () => {
  test("names the coming interview in the subject and lists each item with a link", () => {
    const m = render(base, "https://groundwork.austincoders.com/unsubscribe?t=x");
    expect(m.subject).toBe("Your week: Google dsa round coming up");
    expect(m.text).toContain("Flashcards: 5 cards due for review.");
    expect(m.text).toContain("Interview: Google: DSA round, Thu, 24 Dec");
    expect(m.text).toContain("10:30");
    expect(m.text).toContain("10 days to your interview.");
    expect(m.text).toContain("Stop these emails: https://groundwork.austincoders.com/unsubscribe?t=x");
  });

  test("escapes what users typed", () => {
    const m = render(
      { ...base, rounds: [{ company: '<img src=x onerror="1">', name: "R", at: "2026-12-24T10:30" }] },
      "u"
    );
    expect(m.html).not.toContain("<img");
    expect(m.html).toContain("&lt;img");
    expect(m.html).toContain("Hi Asha,");
  });

  test("a quiet week still reads well", () => {
    const m = render({ ...base, daysActive: 0, chapters: 0, due: 0, rounds: [], classes: [], interviewIn: null }, "u");
    expect(m.subject).toBe("Your week on Groundwork");
    expect(m.text).toContain("Last week was quiet.");
  });
});
