import { describe, expect, it } from "vitest";
import { INITIAL_CARD_STATE, nextCardState, dueDate } from "../../src/lib/learning/sm2";

describe("nextCardState (SM-2)", () => {
  it("good : 1 j, 3 j puis ×facilité", () => {
    const a = nextCardState(INITIAL_CARD_STATE, "good");
    expect(a.intervalDays).toBe(1);
    const b = nextCardState(a, "good");
    expect(b.intervalDays).toBe(3);
    const c = nextCardState(b, "good");
    expect(c.intervalDays).toBe(8);
    expect(c.reps).toBe(3);
  });
  it("again remet à zéro et baisse la facilité sans passer sous 1,3", () => {
    let st = { ease: 1.4, intervalDays: 20, reps: 5 };
    st = nextCardState(st, "again");
    expect(st.reps).toBe(0);
    expect(st.ease).toBe(1.3);
    expect(st.intervalDays).toBeLessThan(1);
  });
  it("easy augmente la facilité et l'intervalle ; plafonné à 365 j", () => {
    const st = nextCardState({ ease: 2.5, intervalDays: 300, reps: 4 }, "easy");
    expect(st.ease).toBe(2.7);
    expect(st.intervalDays).toBe(365);
  });
  it("dueDate", () => {
    expect(dueDate(new Date(0), 2).getTime()).toBe(2 * 86_400_000);
  });
});
