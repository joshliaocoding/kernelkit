import { lessons } from "./course";
import { emptyPortfolio } from "./Portfolio";

export const storageKey = "kernelkit1";
export const initial = {
  version: 3,
  portfolio: emptyPortfolio,
  chapter: 0,
  done: [] as number[],
  notes: "",
  dark: false,
};
const oldDays = [0, 1, 20, 21, 22, 24, 25, 29];
const isDay = (n: number) => Number.isInteger(n) && !!lessons[n];

function parse(raw: string): typeof initial {
  const prior = JSON.parse(raw);
  const migrate = (n: number) => (prior.version >= 2 ? n : oldDays[n]);
  const chapter = migrate(prior.chapter);
  const done: number[] = Array.isArray(prior.done) ? prior.done : [];
  return {
    ...initial,
    chapter: isDay(chapter) ? chapter : 0,
    done: done.map(migrate).filter(isDay),
    notes: prior.notes ?? "",
    portfolio: { ...emptyPortfolio, ...prior.portfolio },
    dark: !!prior.dark,
  };
}

export function readProgress(raw: string) {
  try {
    return parse(raw);
  } catch {
    localStorage.setItem(storageKey + "-backup", raw);
    return initial;
  }
}
