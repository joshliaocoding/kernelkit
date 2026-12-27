import { useState } from "react";
import Review, { FieldGuide } from "./Review";
import { Download, ClipboardCheck } from "lucide-react";
import { lessons } from "./course";

export type PortfolioData = {
  route: string;
  fields: Record<string, string>;
  journal: Record<number, string>;
  checks: string[];
};
export const emptyPortfolio: PortfolioData = {
  route: "Local rehearsal",
  fields: {},
  journal: {},
  checks: [],
};
const fields = [
  [
    "Problem and impact",
    "Who encounters the issue? What should happen, and why does this matter?",
  ],
  [
    "Target and base",
    "Tree, subsystem, branch, full commit ID, affected files and current guidance.",
  ],
  [
    "Reproduction",
    "Architecture, kernel configuration, dependencies and minimal commands. Remove private paths and secrets.",
  ],
  [
    "Before and after",
    "Expected and observed results, logs, passing and failing cases, repetitions, skips and limitations.",
  ],
  [
    "Proposed contribution",
    "Explain the reason for each change, or write a concise report if no patch is appropriate.",
  ],
  [
    "Review and routing",
    "What already covers this case? Which maintainers and lists match? What advice applies to this subsystem?",
  ],
  [
    "Response to review",
    "Quote one technical concern. Answer with evidence, explain changes since v1 and list what you retested.",
  ],
  [
    "Provenance and decision",
    "Describe tools, authorship and licensing. What remains unresolved? State whether to hold, revise or request human review.",
  ],
];
const review = [
  "Another person could reproduce my results from the exact baseline.",
  "I ran the relevant checks and recorded failures and skips honestly.",
  "I checked existing work and current subsystem guidance.",
  "I reviewed the actual diff or report and removed unrelated or private data.",
  "I can explain the contribution, its limitations and all tool assistance.",
  "I verified attribution and understand when a personal sign-off applies.",
];
export function downloadNotes(title: string, text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/markdown;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = title + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export default function Portfolio({
  data,
  change,
  open,
  notes,
}: {
  data: PortfolioData;
  change: (v: PortfolioData) => void;
  open: (day: number) => void;
  notes: string;
}) {
  const [view, select] = useState(0);
  const logs = Object.entries(data.journal).filter(([, v]) => v.trim());
  const count = fields.filter(([k]) => data.fields[k]?.trim()).length;
  const summary = fields
    .map(([k]) => "## " + k + "\n\n" + (data.fields[k]?.trim() || "Pending"))
    .join("\n\n");
  const evidence = logs
    .map(
      ([n, v]) =>
        "## Day " +
        (Number(n) + 1) +
        " · " +
        lessons[Number(n)].name +
        "\n\n" +
        v,
    )
    .join("\n\n");
  const checklist = review
    .map((t) => "- [" + (data.checks.includes(t) ? "x" : " ") + "] " + t)
    .join("\n");
  const local = data.route === "Local rehearsal";
  return (
    <>
      <div className="folioTabs">
        {["Proposal", "Journal", "Review", "Workshop"].map((n, k) => (
          <button key={n} aria-pressed={view === k} onClick={() => select(k)}>
            {n}
          </button>
        ))}
      </div>
      {view === 3 ? (
        <>
          <Review />
          <FieldGuide />
        </>
      ) : view === 0 ? (
        <>
          <p>
            Build a private draft during the course. You have filled {count} of{" "}
            {fields.length} sections. Nothing is sent to maintainers.
          </p>
          <label className="field">
            Contribution route
            <select
              value={data.route}
              onChange={(e) => change({ ...data, route: e.target.value })}
            >
              {[
                "Local rehearsal",
                "Testing report",
                "Documentation patch",
                "Kernel or test patch",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <p className="advice">
            {local
              ? "Keep the classroom fixtures and example identities local. Use this route to practice the entire review process."
              : data.route === "Testing report"
                ? "Report the exact setup, reproducer and result. A testing report can be useful without a patch."
                : data.route === "Documentation patch"
                  ? "Show the user’s obstacle, test the revised example, build the affected pages and compare warnings."
                  : "Demonstrate the failing behavior or coverage gap, explain your minimal change and repeat the same test on the new revision."}
          </p>
          {fields.map(([k, hint]) => (
            <label className="field" key={k}>
              {k}
              <textarea
                value={data.fields[k] || ""}
                placeholder={hint}
                onChange={(e) =>
                  change({
                    ...data,
                    fields: { ...data.fields, [k]: e.target.value },
                  })
                }
              />
            </label>
          ))}
          <button className="primary" onClick={() => select(2)}>
            Review my draft <ClipboardCheck />
          </button>
        </>
      ) : view === 1 ? (
        <>
          <p>
            {logs.length} lab entries. Add predictions and actual results in
            each practice lab. The journal stays in this browser.
          </p>
          {logs.map(([n, v]) => (
            <div key={n} className="log">
              <button onClick={() => open(Number(n))}>
                Day {Number(n) + 1} · {lessons[Number(n)].name}
              </button>
              <p>{v}</p>
            </div>
          ))}
          {!logs.length && (
            <button className="primary" onClick={() => open(0)}>
              Open the first lab
            </button>
          )}
        </>
      ) : (
        <>
          <p>
            <strong>Self-review</strong> · {data.checks.length} /{" "}
            {review.length}
          </p>
          {review.map((t) => (
            <label className="review" key={t}>
              <input
                type="checkbox"
                checked={data.checks.includes(t)}
                onChange={(e) =>
                  change({
                    ...data,
                    checks: e.target.checked
                      ? [...data.checks, t]
                      : data.checks.filter((x) => x !== t),
                  })
                }
              />
              {t}
            </label>
          ))}
          <p className="advice">
            {local
              ? "Practice only. Keep this draft local."
              : count < fields.length || data.checks.length !== review.length
                ? "Hold for revision. Complete the proposal and investigate unchecked items."
                : "Ask a human to review your evidence and routing. This checklist cannot establish correctness, rights or maintainer acceptance."}
          </p>
          <details>
            <summary>How to approach a real submission</summary>
            <p>
              Start from the affected subsystem’s current branch. Check for work
              already in progress and follow its preferred workflow. For a bug
              report include a minimal reproducer, expected and observed
              behavior, exact revision and relevant logs. For a patch, inspect
              the output of git format-patch, checkpatch and get_maintainer.
              Confirm the recipients by hand. Keep mail plain text and send only
              after personal review.
            </p>
            <p>
              Read the DCO in Documentation/process/submitting-patches.rst
              before signing your own work. Treat public mailing lists as
              permanent archives. Never add someone else’s acknowledgment
              without permission. Disclose meaningful generated content and
              testing assistance. Respond inline to feedback and explain changes
              when posting a revised series.
            </p>
          </details>
        </>
      )}
      <hr />
      <p>
        Export includes the draft, review checklist, journal and personal notes.
        Review the file before sharing it.
      </p>
      <button
        className="primary"
        onClick={() =>
          downloadNotes(
            "KernelKit-portfolio",
            [
              "# KernelKit · " + data.route,
              "Private working draft. Review before sharing.",
              summary,
              "## Self-review",
              checklist,
              "# Lab journal",
              evidence,
              "# Personal notes",
              notes,
            ].join("\n\n"),
          )
        }
      >
        <Download /> Export Markdown
      </button>
    </>
  );
}
