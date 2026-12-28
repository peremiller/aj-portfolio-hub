# Fairshare
A local group assignment planner for 2–5 students and up to nine tasks. Open dist/index.html in a modern browser. No dependencies or account required. Run `node test.cjs` to check optimization and simulated interface flows.

## Demo
Load the campus garden example. Maya has 7 hours assigned and only 5 available. Research is locked to Maya. Choose Balance workload, review how each person's time changes, then apply. Reduce everyone's availability to 2 hours to demonstrate the infeasible case. Use Share plan to copy a summary for group chat.

## Design and limits
The solver explores every allowed assignment, pruning branches when their current peak utilization already exceeds the best complete solution. Work estimates are positive half-hour increments. The search prioritizes minimum peak utilization, then the sum of squared utilization, then fewer changes. Worst case is 5^9 assignments. Tasks are indivisible. The team must check skills, deadlines, preferences and estimates. One plan persists in local storage. Copying text does not synchronize devices.

## AI disclosure
OpenAI Codex generated the design, illustration, code and automated tests. No AI service runs in the planner. Disclose the assistance and describe your own contributions accurately. The source bundle includes the local Git history in fairshare.bundle. To restore the project with its history, run `git clone fairshare.bundle fairshare`. The .openai directory in that history contains hosting metadata.
