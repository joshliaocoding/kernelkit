"use client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookMarked,
  BriefcaseBusiness,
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
import { FieldGuide } from "./Review";
import Diagram, { Chip } from "./Diagram";
import Portfolio, { type PortfolioData } from "./Portfolio";
import { initial, readProgress, storageKey } from "./progress";
import {
  lessons,
  terms,
  modules,
  moduleFor,
  months,
  monthFor,
  objective,
  level,
} from "./course";

const number = (i: number) => String(i + 1).padStart(2, "0");
const tabs = ["Lesson", "Practice lab", "Quiz"];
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
  const [mapMonth, viewMonth] = useState(0);
  const setPortfolio = (portfolio: PortfolioData) =>
    set((prev) => ({ ...prev, portfolio }));
  const dialog = useRef<HTMLDialogElement>(null);
  const fromOtherTab = useRef(false);
  const { chapter: i, done, dark } = data,
    l = lessons[i],
    total = lessons.length;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const prior = readProgress(raw);
        set(prior);
        selectSection(moduleFor(prior.chapter));
      }
    } catch {
      save(false);
    }
    load(true);
  }, []);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key !== storageKey || !e.newValue) return;
      const next = readProgress(e.newValue);
      fromOtherTab.current = true;
      set((prev) => ({ ...next, chapter: prev.chapter }));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      save(false);
    }
  }, [data, ready]);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.scrollTo?.(0, 0);
    } else dialog.current?.close();
  }, [modal]);
  function go(n: number, t = 0) {
    set((prev) => ({ ...prev, chapter: n }));
    selectSection(moduleFor(n));
    show(t);
    open(false);
    popup("");
    pick(-1);
    window.scrollTo(0, 0);
  }
  function resource(s: string) {
    viewMonth(monthFor(moduleFor(i)));
    find("");
    open(false);
    popup(s);
  }
  function answer(n: number) {
    pick(n);
    if (n === l.answer && !done.includes(i))
      set((prev) => ({ ...prev, done: [...prev.done, i] }));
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
            Quiz progress{" "}
            <span>
              {done.length} / {total}
            </span>
          </div>
          <div className="track">
            <div style={{ width: (100 * done.length) / total + "%" }} />
          </div>
          <button
            className="mapButton"
            onClick={() => resource("Six-month course map")}
          >
            <CalendarDays /> Course map <ChevronRight />
          </button>
          <div className="chooseWeek chooseMonth">
            <select
              aria-label="Course month"
              value={monthFor(section)}
              onChange={(e) =>
                selectSection(months[Number(e.target.value)].from)
              }
            >
              {months.map((m, k) => (
                <option key={k} value={k}>
                  Month {k + 1} · {m.title}
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
          <div className="chooseWeek">
            <select
              aria-label="Course section"
              value={section}
              onChange={(e) => selectSection(Number(e.target.value))}
            >
              {modules.map(
                (m, k) =>
                  monthFor(k) === monthFor(section) && (
                    <option key={k} value={k}>
                      Week {k + 1} · {m.title}
                    </option>
                  ),
              )}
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
          <button onClick={() => resource("Portfolio")}>
            <BriefcaseBusiness />
            Portfolio
          </button>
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
          <div className="crumb">Linux Contributor Course</div>
          <ChevronRight size={15} className="chev" />
          <span className="crumb2">
            Month {monthFor(moduleFor(i)) + 1} of 6
          </span>
          <span className="saved">
            <i />
            {saved ? "Saved locally" : "Session only"}
          </span>
          <button
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={() => set((prev) => ({ ...prev, dark: !prev.dark }))}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <article key={i}>
          <section className="hero">
            <div className="grid" />
            <Computer />
            <div className="heroText">
              <div className="eyebrow">
                Week {moduleFor(i) + 1} · Day {number(i)} of {total}
              </div>
              <h1>{l.name}</h1>
              <p>{l.intro}</p>
              <div className="meta">
                <Clock3 />
                {l.time}
                <b />
                <Signal />
                {level(i)}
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
                      {i === 0
                        ? "Your six-month project"
                        : i >= 30
                          ? "Today’s assignment"
                          : "Your next step"}
                    </strong>
                    <p>
                      {i === 0
                        ? "Over six months, boot a kernel you compiled, investigate how Linux manages processes and memory, then write tests and prepare a contribution for review. Plan for 15–45 minutes most days and extra time for builds. Take the quizzes to track progress. Use the simulator to rehearse and an x86-64 Ubuntu terminal for real evidence."
                        : i >= 30
                          ? l.check
                          : l.task +
                            ". Open the practice lab to follow the commands and compare your output."}
                    </p>
                  </div>
                </div>
                {objective(i) && (
                  <details className="milestone">
                    <summary>Weekly deliverable</summary>
                    <p>{objective(i)}</p>
                  </details>
                )}
                {i >= 147 && <FieldGuide />}
                <Next label="Open practice lab" action={() => go(i, 1)} />
              </>
            ) : tab === 1 ? (
              <Lab
                lesson={l}
                next={() => go(i, 2)}
                entry={data.portfolio.journal[i] ?? ""}
                updateEntry={(v) =>
                  setPortfolio({
                    ...data.portfolio,
                    journal: { ...data.portfolio.journal, [i]: v },
                  })
                }
                portfolio={() => resource("Portfolio")}
              />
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
        className={modal === "Portfolio" ? "wide" : ""}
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
          {modal === "Portfolio" ? (
            <Portfolio
              data={data.portfolio}
              change={setPortfolio}
              notes={data.notes}
              open={(n) => go(n, 1)}
            />
          ) : modal === "Six-month course map" ? (
            <>
              <p>26 weeks · 182 days · {done.length} quizzes passed</p>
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
              <div className="months" aria-label="Browse months">
                {months.map((month, n) => (
                  <button
                    key={n}
                    aria-label={"Month " + (n + 1)}
                    aria-pressed={mapMonth === n}
                    onClick={() => viewMonth(n)}
                  >
                    {n + 1}
                  </button>
                ))}
              </div>
              <h3 className="monthTitle">
                Month {mapMonth + 1} · {months[mapMonth].title}
              </h3>
              <p>{months[mapMonth].goal}</p>
              {modules.map(
                (m, k) =>
                  monthFor(k) === mapMonth && (
                    <div key={k} className="unit">
                      <strong>
                        Week {k + 1} · {m.title}
                      </strong>
                      <div>
                        {lessons.map(
                          (lesson, n) =>
                            n >= m.start &&
                            n < m.end && (
                              <button
                                key={n}
                                title={lesson.name}
                                aria-label={
                                  "Day " + number(n) + " " + lesson.name
                                }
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
                  ),
              )}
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
                onChange={(e) => {
                  const notes = e.target.value;
                  set((prev) => ({ ...prev, notes }));
                }}
              />
            </>
          ) : modal === "Reset progress" ? (
            <>
              <p>
                Clear quiz progress and return to Day 01? Your notes, journal
                and portfolio will stay.
              </p>
              <button
                className="primary"
                onClick={() => {
                  go(0);
                  set((prev) => ({ ...prev, done: [] }));
                }}
              >
                Reset progress
              </button>
            </>
          ) : modal === "Course complete" ? (
            <>
              <Trophy />
              <p>
                You passed all 182 quizzes. Finish your contribution portfolio
                with actual test evidence, a review response and a decision
                about next steps. Simulated results cannot certify a real build
                or a contribution.
              </p>
              <button className="primary" onClick={() => resource("Portfolio")}>
                Review portfolio
              </button>
              <Next label="Review final lab" action={() => go(total - 1, 1)} />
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
  entry,
  updateEntry,
  portfolio,
}: {
  lesson: (typeof lessons)[number];
  entry: string;
  updateEntry: (v: string) => void;
  portfolio: () => void;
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
      <div className="journal">
        <h3>Lab journal</h3>
        <p>
          Record your prediction, command, observation and conclusion. Label
          simulated output clearly. Keep private information out of logs.
        </p>
        <textarea
          aria-label="Lab journal"
          placeholder="I expected… I observed… My evidence shows…"
          value={entry}
          onChange={(e) => updateEntry(e.target.value)}
        />
        <button onClick={portfolio}>
          <BriefcaseBusiness />
          View portfolio
        </button>
      </div>
      <Next label="Take the quiz" action={next} />
    </>
  );
}
