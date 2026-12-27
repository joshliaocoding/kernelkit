import { useState } from "react";

const cases = [
  {
    name: "Does this prove a fix?",
    artifact:
      "Subject: [PATCH] selftests: Fix the pipe test\n\nI changed the check and it passes now.\nTested on Linux.",
    question: "What would make the claim independently testable?",
    options: [
      "Add a longer subject and a screenshot.",
      "Give the exact base, failing command, expectation, change and before/after output.",
      "Mention that the build produced no warnings.",
    ],
    answer: 1,
    reason:
      "A green result can come from weakening a check. A minimal failure on the old code and a comparison under the same conditions show what changed.",
  },
  {
    name: "Inspect a test diff",
    artifact:
      '- ksft_test_result(flags >= 0 && !(flags & FD_CLOEXEC),\n+ ksft_test_result(!(flags & FD_CLOEXEC),\n                   "duplicate flag\\n");',
    question:
      "A reviewer asks whether this still diagnoses an unsuccessful fcntl. Which reply is technically accurate?",
    options: [
      "The new expression always passes for -1.",
      "Checking FD_CLOEXEC proves fcntl succeeded.",
      "With -1 the bit is set and this fails, but a setup error is indistinguishable from a real flag failure. Report errors separately.",
    ],
    answer: 2,
    reason:
      "The failed syscall returns -1. A dedicated error path can report errno and avoid confusing a setup problem with unexpected descriptor behavior.",
  },
  {
    name: "Check what ran",
    artifact:
      "$ ./run-filtered-tests\nSelected suites: 0\nFailures: 0\nExit status: 0",
    question: "Can you offer a Tested-by tag based on this run?",
    options: [
      "No. Check configuration, selected tests and the actual revision, then run again.",
      "Yes. The process returned zero.",
      "Yes, if another contributor tested a similar patch.",
    ],
    answer: 0,
    reason:
      "A testing statement describes work you actually performed. Name the test and environment, and confirm execution before offering any tag.",
  },
  {
    name: "Identify the audience",
    artifact:
      "Change: one KUnit documentation example\nTo: every address from a year of Git history\nCc: unrelated driver lists",
    question: "How would you revise the mailing plan?",
    options: [
      "Send separate copies to every address.",
      "Check the exact diff against MAINTAINERS and get_maintainer, confirm current list and subsystem rules, then drop unrelated recipients.",
      "Send it privately to one author and omit all lists.",
    ],
    answer: 1,
    reason:
      "History supplies clues. Current maintainer entries, file scope and the subsystem’s procedure determine the appropriate audience.",
  },
  {
    name: "Answer a review",
    artifact:
      "> Does this still work at exactly four bytes?\n> Please include a regression test.",
    question:
      "You tested 0, 3, 4, 5, 8 and 9, and observed a failure at 3 on the original revision. Which response is strongest?",
    options: [
      "Done. See my branch.",
      "I think so. Please merge.",
      "Four bytes still gives one group. I added boundary cases in v2. Three failed on the old revision and all six passed on the revised one.",
    ],
    answer: 2,
    reason:
      "A useful reply answers the concrete question, identifies the revision and reports both the failure and the retest. Only claim the results in your own logs.",
  },
  {
    name: "Decide whether to submit",
    artifact:
      "Origin: classroom exercise\nChange: private boot greeting\nStatus: compiles, QEMU boots\nNeed: no upstream user identified",
    question: "What belongs in a real review queue?",
    options: [
      "Keep this local and find a reproducible problem or offer relevant testing.",
      "Send the greeting as a first contribution.",
      "Add a sign-off and send it as a cleanup.",
    ],
    answer: 0,
    reason:
      "A successful exercise can demonstrate skill without providing value upstream. Maintainer time is limited. A real testing report with concrete evidence can be more useful.",
  },
];
export default function Review() {
  const [n, step] = useState(0),
    [pick, choose] = useState(-1);
  const c = cases[n];
  return (
    <div className="workshop">
      <div className="eyebrow">
        Mock review · {n + 1} / {cases.length}
      </div>
      <h3>{c.name}</h3>
      <pre>{c.artifact}</pre>
      <p>{c.question}</p>
      {c.options.map((o, i) => (
        <button
          key={i}
          className={
            "option " +
            (pick === i ? (pick === c.answer ? "right" : "wrong") : "")
          }
          onClick={() => choose(i)}
        >
          <span>{"ABC"[i]}</span>
          {o}
        </button>
      ))}
      {pick >= 0 && (
        <p role="status" className="advice">
          <strong>{pick === c.answer ? "Correct. " : "Try again. "}</strong>
          {c.reason}
        </p>
      )}
      {pick === c.answer && (
        <button
          className="primary"
          onClick={() => {
            step((n + 1) % cases.length);
            choose(-1);
          }}
        >
          {n === cases.length - 1 ? "Repeat workshop" : "Next review"}
        </button>
      )}
    </div>
  );
}

export function FieldGuide() {
  return (
    <details className="guide">
      <summary>From a private exercise to a real contribution</summary>
      <h3>1. Identify a need</h3>
      <p>
        Reproduce the problem on the current relevant branch. Check recent
        history, active discussions and existing coverage. If your test only
        passes on a developer’s proposed patch, a report in that thread may be
        the best contribution. Never send a classroom fixture.
      </p>
      <h3>2. Choose the right evidence</h3>
      <p>
        For a report, give the revision, architecture, configuration, command,
        expected result, actual result and minimal relevant log. For a
        documentation fix, run the example before and after and check the
        rendered page. For a code change, include a focused test and its
        negative control. Separate environment failures from behavior failures.
      </p>
      <h3>3. Prepare a real patch locally</h3>
      <p>
        Use these examples only for your own original change on a clean topic
        branch. Replace path/to/file with the affected path. Check every staged
        line, look for unrelated edits, and use an identity appropriate for a
        permanent public record.
      </p>
      <pre>{`git status --short
git add -- path/to/file
git diff --cached --check
git diff --cached
git log -5 --oneline -- path/to/file`}</pre>
      <p>
        Read the Developer’s Certificate of Origin in
        Documentation/process/submitting-patches.rst. If you can personally
        certify the contribution and have reviewed its provenance and licensing,
        git commit -s records your sign-off. Write a short subsystem-prefixed
        subject, a blank line, the impact, why it happens, why the solution
        works and how you tested it. Follow local rules for Fixes, Link and
        other tags. Do not invent a tag or sign for another person.
      </p>
      <pre>{`git format-patch -1 --base=HEAD^ --stdout > ../candidate.patch
scripts/checkpatch.pl ../candidate.patch
scripts/get_maintainer.pl ../candidate.patch
git show --check HEAD`}</pre>
      <p>
        Use a fresh output filename for each draft. Read diagnostics in context.
        Resolve each one or explain the exception. Check the relevant entries in
        MAINTAINERS, including the tree, file patterns, lists, exclusions and
        subsystem instructions.
      </p>
      <h3>4. Preview without sending</h3>
      <pre>{`git send-email --dry-run --suppress-cc=all --to=review@example.invalid ../candidate.patch`}</pre>
      <p>
        This local rehearsal uses an invalid recipient and dry-run mode. Inspect
        the headers, author, subject and patch in plain text. An actual
        submission is a separate decision. Confirm provider configuration and
        any automatic recipients. Test delivery to yourself first. Follow the
        subsystem’s method, typically plain-text inline email to the relevant
        maintainers and list. Never paste passwords into course notes.
      </p>
      <h3>5. Handle review</h3>
      <p>
        Keep the thread context and reply inline to specific points. Explain any
        disagreement with evidence. For a revision, preserve the rationale in
        each commit and add a change history after the separator or in a cover
        letter. Export the updated series with git format-patch -v2 and the
        correct base range. Retest against the new base and review git
        range-diff. If there is no response, verify routing and wait at least a
        week, often longer. Follow subsystem-specific guidance.
      </p>
      <p>
        Read the local tree’s Documentation/process files for
        submitting-patches, coding-style, submit-checklist and
        generated-content. Document substantial tool assistance and how its
        output was verified. For a potentially sensitive security issue, follow
        the project’s private reporting process instead of posting publicly.
      </p>
    </details>
  );
}
