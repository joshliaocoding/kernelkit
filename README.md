# KernelKit

A six-month course for learners who know basic C and shell commands. In 182 days, learners boot Linux, investigate OS behavior, write tests, bisect a regression and prepare a contribution portfolio.

| Month | Weeks | Outcome |
| --- | --- | --- |
| 1 | 1–4 | Build and boot a Linux guest with a C init |
| 2 | 5–9 | Record reproducible builds, write a launcher and reason about synchronization |
| 3 | 10–13 | Investigate memory, files, readiness and measurement |
| 4 | 14–17 | Read boot code, test a private kernel edit and establish a Git baseline |
| 5 | 18–21 | Exercise KUnit and kselftest and bisect a controlled regression |
| 6 | 22–26 | Review docs, revise patches and prepare a tested contribution or local rehearsal |

## Learning workflow

Work through each week in order. Allow 15–45 minutes most days and extra time to compile. Browser labs check commands against examples. Real experiments need an x86-64 Ubuntu environment and disk space for multiple kernel trees. Keep the pinned boot image in an offline QEMU guest. Never run the example power-off program on your host.

Quiz completion, lab evidence and contribution readiness are separate. The journal and portfolio are stored in this browser. Download Markdown backups from the portfolio. No data is submitted to maintainers. Classroom fixtures and fictional identities must stay local. Genuine work needs a real purpose, current subsystem guidance, personally verified tests and appropriate attribution.

## Run locally

Use Node.js 22 or 24 with npm.

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 3120
```

Open http://127.0.0.1:3120. On Windows the included launcher is another option. For production use `npm run build` and `npm start`. Vercel deploys the main branch.

## Course sources

The first 30 lessons and the syllabus are in app/course.ts. The remaining 152 sessions are in app/advanced.json, organized by week. app/Portfolio.tsx contains the portfolio and independent review checklist. Keep lesson order stable to preserve progress.

The contribution track uses Linux’s in-tree guides on submitting patches, coding style, tool-generated content, KUnit, selftests and checkpatch. Learners can read them directly from their upstream checkout. Current instructions for the affected subsystem take precedence over examples.
