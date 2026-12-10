# Week 14.2 — Practice Challenge: student grade calculator

A Node.js CLI that reads `students.json`, calculates each student's average
and letter grade, writes `grades.json` and prints a formatted table.

## Run it

```bash
cd week14.2/grade-calculator
node grades.js

# custom files
node grades.js my-students.json my-report.json
```

## Input

`students.json` is an array; each student needs a name and exactly three
numeric scores from 0 to 100:

```json
[
  { "name": "Ziyodulloh", "scores": [94, 88, 91] }
]
```

## Grading scale

| Grade | Average |
|---|---|
| A | 90 and above |
| B | 80 – 89.99 |
| C | 70 – 79.99 |
| D | 60 – 69.99 |
| F | below 60 |

The letter is computed from the **exact** average, so `89.99` is a B and only
`90` or more is an A.

## Output

```
Student Grades (5 students)

┌───┬──────────────┬────────────┬─────────┬───────┐
│ # │ Name         │ Scores     │ Average │ Grade │
├───┼──────────────┼────────────┼─────────┼───────┤
│ 1 │ Ziyodulloh   │ 94, 88, 91 │   91.00 │ A     │
│ 2 │ Elbek        │ 79, 84, 81 │   81.33 │ B     │
│ 3 │ Muhammadamin │ 73, 69, 76 │   72.67 │ C     │
│ 4 │ Abdulaziz    │ 62, 66, 59 │   62.33 │ D     │
│ 5 │ Abubakr      │ 48, 55, 61 │   54.67 │ F     │
└───┴──────────────┴────────────┴─────────┴───────┘

Class average: 72.40   A: 1  B: 1  C: 1  D: 1  F: 1
Saved to grades.json
```

`grades.json` keeps every name and its scores, and adds `average` and `grade`,
plus `classAverage` and `gradeCounts`.

## Error handling

Every bad input prints one short line and sets exit code 1 — no stack trace,
and `grades.json` is not touched:

```bash
$ node grades.js nope.json
Error: Can't find …/nope.json

$ node grades.js bad.json
Error: Student #1 (Test) has an invalid score: "95"

$ node grades.js broken.json
Error: broken.json is not valid JSON (…)
```

## Notes

- Averages are rounded to 2 decimals for display and storage; the grade uses
  the unrounded value.
- Column widths come from the longest cell, so longer names still line up.
- The same calculation is mirrored by the browser demo on the task page.
