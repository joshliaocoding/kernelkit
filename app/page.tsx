"use client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookMarked,
  Check,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  Clock3,
  Copy,
  FileText,
  Lightbulb,
  Menu,
  Moon,
  PanelLeft,
  Play,
  RotateCcw,
  Search,
  Signal,
  SquareTerminal,
  Sun,
  X,
  CircleHelp,
  Trophy,
  CheckCheck,
} from "lucide-react";
import Computer from "./Computer";
import Diagram, { Chip } from "./Diagram";
import { lessons, terms, modules, moduleFor } from "./course";

const number = (i: number) => String(i + 1).padStart(2, "0");
const tabs = ["Lesson", "Practice lab", "Quiz"];
const initial = {
  version: 2,
  chapter: 0,
  done: [] as number[],
  notes: "",
  dark: false,
};
export default function Page() {
  const [data, set] = useState(initial),
    [ready, load] = useState(false),
    [saved, save] = useState(true);
  const [tab, show] = useState(0),
    [mobile, open] = useState(false),
    [hidden, hide] = useState(false);
  const [modal, popup] = useState(""),
    [search, find] = useState(""),
    [choice, pick] = useState(-1);
  const [section, selectSection] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const { chapter: i, done, dark } = data,
    l = lessons[i],
    total = lessons.length;
  useEffect(() => {
    try {
      const raw = localStorage.getItem("kernelkit1");
      if (raw) {
        const prior = JSON.parse(raw);
        const oldDays = [0, 1, 20, 21, 22, 24, 25, 29];
        const migrate = (n: number) => (prior.version === 2 ? n : oldDays[n]);
        const chapter = migrate(prior.chapter) ?? 0;
        const completed: number[] = prior.done
          .map(migrate)
          .filter((n: number) => !!lessons[n]);
        set({
          ...initial,
          chapter,
          done: completed,
          notes: prior.notes ?? "",
          dark: !!prior.dark,
        });
        selectSection(moduleFor(chapter));
      }
    } catch {
      save(false);
    }
    load(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("kernelkit1", JSON.stringify(data));
      } catch {
        save(false);
      }
  }, [data, ready]);
  useEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  function go(n: number, t = 0) {
    set({ ...data, chapter: n });
    selectSection(moduleFor(n));
    show(t);
    open(false);
    popup("");
    pick(-1);
    window.scrollTo(0, 0);
  }
  function resource(s: string) {
    find("");
    open(false);
    popup(s);
  }
  function answer(n: number) {
    pick(n);
    if (n === l.answer && !done.includes(i))
      set({ ...data, done: [...done, i] });
  }
  return (
    <div
      className={
        "app " +
        (dark ? "dark " : "") +
        (hidden ? "collapsed " : "") +
        (mobile ? "mobile" : "")
      }
    >
      {mobile && (
        <button
          aria-label="Close menu"
          className="overlay"
          onClick={() => open(false)}
        />
      )}
      <aside>
        <div className="brand">
          <Chip />
          KernelKit
          <button
            className="smallOnly"
            aria-label="Close sidebar"
            onClick={() => open(false)}
          >
            <X />
          </button>
        </div>
        <div className="sideBody">
          <div className="progress">
            Course progress{" "}
            <span>
              {done.length} / {total}
            </span>
          </div>
          <div className="track">
            <div style={{ width: (100 * done.length) / total + "%" }} />
          </div>
          <button
            className="mapButton"
            onClick={() => resource("30-day course map")}
          >
            <CalendarDays /> Course map <ChevronRight />
          </button>
          <div className="chooseWeek">
            <select
              aria-label="Course section"
              value={section}
              onChange={(e) => selectSection(Number(e.target.value))}
            >
              {modules.map((m, k) => (
                <option key={k} value={k}>
                  {k === 4 ? "Days 29–30" : "Week " + (k + 1)} · {m.title}
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
          <nav>
            {lessons.map(
              (item, n) =>
                n >= modules[section].start &&
                n < modules[section].end && (
                  <button
                    key={n}
                    aria-current={n === i ? "step" : undefined}
                    onClick={() => go(n)}
                  >
                    <span className={done.includes(n) ? "done" : ""}>
                      {done.includes(n) ? <Check size={15} /> : number(n)}
                    </span>
                    {item.name}
                  </button>
                ),
            )}
          </nav>
        </div>
        <footer>
          <button onClick={() => resource("Glossary")}>
            <BookMarked />
            Glossary
          </button>
          <button onClick={() => resource("My notes")}>
            <FileText />
            My notes
          </button>
          <button onClick={() => resource("Reset progress")}>
            <RotateCcw />
            Reset progress
          </button>
        </footer>
      </aside>
      <main>
        <header>
          <button
            aria-label="Toggle days"
            className="desktop"
            onClick={() => hide(!hidden)}
          >
            <PanelLeft />
          </button>
          <button
            className="smallOnly"
            aria-label="Show days"
            onClick={() => open(true)}
          >
            <Menu />
          </button>
          <div className="crumb">Linux Kernel from Scratch</div>
          <ChevronRight size={15} className="chev" />
          <span className="crumb2">Day {number(i)} of 30</span>
          <span className="saved">
            <i />
            {saved ? "Saved locally" : "Session only"}
          </span>
          <button
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={() => set({ ...data, dark: !dark })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <article key={i}>
          <section className="hero">
            <div className="grid" />
            <Computer />
            <div className="heroText">
              <div className="eyebrow">Day {number(i)} of 30</div>
              <h1>{l.name}</h1>
              <p>{l.intro}</p>
              <div className="meta">
                <Clock3 />
                {l.time}
                <b />
                <Signal />
                Beginner
              </div>
            </div>
          </section>
          <div className="tabs">
            {[BookOpen, SquareTerminal, CircleHelp].map((Icon, j) => (
              <button
                key={j}
                aria-pressed={tab === j}
                onClick={() => {
                  show(j);
                  pick(-1);
                }}
              >
                <Icon />
                {tabs[j]}
              </button>
            ))}
          </div>
          <div className="content" key={tab}>
            {tab === 0 ? (
              <>
                <h2>{l.title}</h2>
                <p>{l.body}</p>
                {i === 0 && <Diagram />}
                <h3>{l.topic}</h3>
                <p>{l.detail}</p>
                <div className="tip">
                  <Lightbulb />
                  <div>
                    <strong>
                      {i === 0 ? "What you’ll build" : "Your next step"}
                    </strong>
                    <p>
                      {i === 0
                        ? "Over 30 days, explore how Linux runs programs, shares CPU time and manages memory. Then compile Linux, write a tiny C program and boot both in a virtual machine. Plan for 15–30 minutes most days and extra time on build days. Each quiz marks a day complete. Use the simulator here or follow the labs in order in an x86-64 Ubuntu terminal for a real build."
                        : l.task +
                          ". Open the practice lab to follow the commands and compare your output."}
                    </p>
                  </div>
                </div>
                <Next label="Open practice lab" action={() => go(i, 1)} />
              </>
            ) : tab === 1 ? (
              <Lab lesson={l} next={() => go(i, 2)} />
            ) : (
              <>
                <div className="eyebrow">Knowledge check</div>
                <h2>{l.q}</h2>
                {l.choices.map((c, k) => (
                  <button
                    key={k}
                    className={
                      "option " +
                      (choice === k
                        ? choice === l.answer
                          ? "right"
                          : "wrong"
                        : "")
                    }
                    onClick={() => answer(k)}
                  >
                    <span>{"ABC"[k]}</span>
                    {c}
                    {choice === k && (choice === l.answer ? <Check /> : <X />)}
                  </button>
                ))}
                {choice >= 0 && (
                  <div className="tip">
                    <Lightbulb />
                    <div>
                      <strong>
                        {choice === l.answer
                          ? "Correct! Day complete."
                          : "Try again"}
                      </strong>
                      <p>{l.why}</p>
                    </div>
                  </div>
                )}
                {choice === l.answer && (
                  <Next
                    label={
                      done.length === total ? "See course summary" : "Next day"
                    }
                    action={() =>
                      done.length === total
                        ? resource("Course complete")
                        : go(
                            i === total - 1
                              ? lessons.findIndex((_, k) => !done.includes(k))
                              : i + 1,
                          )
                    }
                  />
                )}
              </>
            )}
          </div>
          <div className="bottom">
            {i > 0 && (
              <button onClick={() => go(i - 1)}>
                <ArrowLeft /> Previous day
              </button>
            )}
            {i < total - 1 && (
              <button onClick={() => go(i + 1)}>
                Next day <ArrowRight />
              </button>
            )}
          </div>
        </article>
      </main>
      <dialog
        ref={dialog}
        onCancel={() => popup("")}
        onClick={(e) => {
          if (e.target === dialog.current) popup("");
        }}
      >
        <section>
          <div className="modalHead">
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => popup("")}>
              <X />
            </button>
          </div>
          {modal === "30-day course map" ? (
            <>
              <p>
                Explore one lesson each day. Start with the first unfinished
                quiz or pick a day below.
              </p>
              {done.length < total && (
                <button
                  className="primary resume"
                  onClick={() =>
                    go(lessons.findIndex((_, n) => !done.includes(n)))
                  }
                >
                  Continue to Day{" "}
                  {number(lessons.findIndex((_, n) => !done.includes(n)))}
                  <ArrowRight />
                </button>
              )}
              {modules.map((m, k) => (
                <div key={k} className="unit">
                  <strong>
                    {k === 4 ? "Days 29–30" : "Week " + (k + 1)} · {m.title}
                  </strong>
                  <div>
                    {lessons.map(
                      (lesson, n) =>
                        n >= m.start &&
                        n < m.end && (
                          <button
                            key={n}
                            title={lesson.name}
                            aria-label={"Day " + number(n) + " " + lesson.name}
                            aria-current={n === i ? "step" : undefined}
                            className={done.includes(n) ? "passed" : ""}
                            onClick={() => go(n)}
                          >
                            {number(n)}
                            {done.includes(n) && <Check />}
                          </button>
                        ),
                    )}
                  </div>
                </div>
              ))}
            </>
          ) : modal === "Glossary" ? (
            <>
              <label>
                <Search />
                <input
                  placeholder="Search terms"
                  value={search}
                  onChange={(e) => find(e.target.value)}
                />
              </label>
              {Object.entries(terms)
                .filter((pair) =>
                  pair.join(" ").toLowerCase().includes(search.toLowerCase()),
                )
                .map(([key, v]) => (
                  <p key={key}>
                    <strong>{key}</strong>
                    <br />
                    {v}
                  </p>
                ))}
              {!Object.entries(terms).some((pair) =>
                pair.join(" ").toLowerCase().includes(search.toLowerCase()),
              ) && <p>No matching terms.</p>}
            </>
          ) : modal === "My notes" ? (
            <>
              <p>
                {saved
                  ? "Notes are saved in this browser."
                  : "Notes are available for this session only."}
              </p>
              <textarea
                value={data.notes}
                placeholder="Write your course notes…"
                onChange={(e) => set({ ...data, notes: e.target.value })}
              />
            </>
          ) : modal === "Reset progress" ? (
            <>
              <p>
                Clear all daily completions and return to Day 01? Your notes
                will stay.
              </p>
              <button
                className="primary"
                onClick={() => {
                  go(0);
                  set({ ...data, chapter: 0, done: [] });
                }}
              >
                Reset progress
              </button>
            </>
          ) : modal === "Course complete" ? (
            <>
              <Trophy />
              <p>
                You passed all 30 quizzes. To confirm a real build, check that
                your QEMU greeting matches your kernel release. Simulated output
                only demonstrates the expected result.
              </p>
              <Next
                label="Review verification"
                action={() => go(total - 1, 1)}
              />
            </>
          ) : null}
        </section>
      </dialog>
    </div>
  );
}
function Next({ label, action }: { label: string; action: () => void }) {
  return (
    <button className="primary" onClick={action}>
      {label}
      <ArrowRight />
    </button>
  );
}
function Lab({
  lesson: l,
  next,
}: {
  lesson: (typeof lessons)[number];
  next: () => void;
}) {
  const [copied, copy] = useState("Copy"),
    [text, type] = useState(""),
    [step, advance] = useState(0),
    [error, warn] = useState(false);
  const commands = l.cmd.split(/\n(?!  )/).reduce<string[]>((a, line) => {
    const prev = a[a.length - 1];
    if (prev?.includes("<<") && !prev.endsWith("\n" + prev.split("'")[1]))
      a[a.length - 1] += "\n" + line;
    else a.push(line);
    return a;
  }, []);
  const current = commands[step];
  function run() {
    if (text.trim() !== current.trim()) {
      warn(true);
      return;
    }
    warn(false);
    advance(step + 1);
    type("");
  }
  return (
    <>
      <h2>{l.task}</h2>
      <p>{l.explain}</p>
      <div className="terminal">
        <div>
          Bash · Linux terminal
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(l.cmd);
                copy("Copied");
                setTimeout(() => copy("Copy"), 1800);
              } catch {
                copy("Select code manually");
              }
            }}
          >
            {copied === "Copied" ? <CheckCheck /> : <Copy />}
            {copied}
          </button>
        </div>
        <pre>{l.cmd}</pre>
      </div>
      <h3>Practice here</h3>
      <p>
        This simulator checks each command against the example. To build for
        real, run the block above in Ubuntu. The browser never runs shell
        commands.
      </p>
      <div className="terminal">
        <div>
          Simulator · {step} / {commands.length}
          <button
            onClick={() => {
              advance(0);
              type("");
              warn(false);
            }}
          >
            <RotateCcw />
            Restart
          </button>
        </div>
        {current ? (
          <>
            <pre>$ {current}</pre>
            <textarea
              aria-label="Practice command"
              spellCheck={false}
              rows={Math.min(10, current.split("\n").length + 1)}
              placeholder="Type the command above or use Fill"
              value={text}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !current.includes("\n")
                ) {
                  e.preventDefault();
                  run();
                }
              }}
            />
            {error && (
              <p>
                Check spelling, spaces and flags. Use Fill to try the example.
              </p>
            )}
            <div>
              <button
                onClick={() => {
                  type(current);
                  warn(false);
                }}
              >
                Fill command
              </button>
              <button onClick={run}>
                <Play />
                Run
              </button>
            </div>
          </>
        ) : (
          <pre>
            Example output{"\n"}
            {l.result}
          </pre>
        )}
      </div>
      <details>
        <summary>Expected output</summary>
        <pre>{l.result}</pre>
      </details>
      <p>{l.check}</p>
      <details>
        <summary>Troubleshooting</summary>
        <p>{l.fix}</p>
      </details>
      <Next label="Take the quiz" action={next} />
    </>
  );
}
