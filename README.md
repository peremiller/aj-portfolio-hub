# Fairshare

[Open the student project planner](https://fairshare-study.ajmillertperez562.chatgpt.site)

Maya has seven hours of work and five hours free. Can her group redistribute assignments without giving up the research she volunteered for? Try **Balance workload** in the campus garden example. The busiest student's load falls from 140% to 83% of available time.

## Run locally

    git clone --single-branch --branch fairshare https://github.com/peremiller/aj-portfolio-hub.git fairshare
    cd fairshare
    node test.cjs

Open **dist/index.html** in a modern browser. No installation or account is needed. Node.js is only required for the tests. The project lives on its own branch with an independent history.

## Try it

1. Select **Load example** in a fresh browser session. Loading replaces any local plan.
2. Review the fixed research task, then choose **Balance workload**. Maya, Leo and Sam go from 7, 2 and 3 hours to 4, 3 and 5 hours respectively.
3. Choose **Apply split** and **Share plan** to copy a snapshot.
4. Use **Edit team** to set everyone's availability to two hours. The team now has six hours for twelve hours of work. Balancing reports that no split fits.

## Design and limits

The solver in dist/solver.js explores whole-task assignments, pruning branches when their current peak utilization exceeds the best complete solution. It minimizes the highest fraction of available time used. Ties favor a smaller sum of squared fractions, then fewer changes. A lock fixes the task's owner. Positive half-hour increments and limits of five people and nine tasks keep the worst case to 5⁹ possible assignments.

Each browser saves one plan locally. Sharing copies text. There is no live sync. Students still need to check skills, time estimates, deadlines and preferences together.

## Cosmo Hacks 2026

Fairshare was built from scratch during the event window. The original commits cover the optimizer, tests, interface, illustration and local storage. No earlier Archive application code was imported. OpenAI Codex generated the design, code, SVG and automated tests with AI assistance. The running planner uses deterministic JavaScript and makes no AI calls.
