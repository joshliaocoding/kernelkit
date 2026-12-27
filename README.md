# KernelKit

A 30-day Next.js and TypeScript course for beginning C and shell users. All lesson content, diagrams, fonts, troubleshooting and practice are bundled locally.

## Run the site

Use Node.js 22 or 24 with npm. From the folder containing package.json, run these commands.

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 3120
```

On Windows you can also double-click Start KernelKit.cmd. Open http://127.0.0.1:3120 once the server is ready. Keep the terminal running. Press Ctrl+C to stop.

For production, run `npm run build` followed by `npm start`. The default production port is 3000.

## 30-day course

| Days | Focus | Milestone |
| --- | --- | --- |
| 1–7 | Shell, C, system calls, descriptors and pipes | Trace program output |
| 8–14 | Processes, scheduling, threads and synchronization | Protect a shared counter |
| 15–21 | Virtual memory, files, permissions, drivers and interrupts | Inspect Linux and verify the source archive |
| 22–28 | Kernel configuration, compilation, ELF and initramfs | Boot a guest and print PID 1 |
| 29–30 | Incremental rebuild and verification | Compare two boot logs and explain the results |

Most days take 15–30 minutes. Allow more time for compilation. Run the real labs in order and keep the same workspace between days.

## Learn

Each day has a lesson, practice lab and quiz. Correct answers mark days complete. Progress, notes and theme stay in this browser for this site address. No account or external tutorial is needed.

The simulator checks commands against examples and displays illustrative output. For the real exercise use a separate x86-64 Ubuntu 24.04 terminal as explained in Day 2. The package installation and Linux archive download need internet access. Use a fresh workspace. The C program is intended only as PID 1 inside the offline QEMU guest. Never execute it on the host.

## Edit

Lesson content and glossary live in app/course.ts. Course navigation and the simulator live in app/page.tsx. The computer illustration and interactive diagram are SVG components in app. Global styles live in app/style.css.
