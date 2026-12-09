#!/usr/bin/env node
/**
 * Week 14.2 — Practice Challenge: Student Grade Calculator CLI.
 *
 * Reads students.json, works out each student's average and letter grade,
 * writes grades.json and prints a table in the terminal.
 *
 *   node grades.js                       # students.json -> grades.json
 *   node grades.js in.json out.json      # custom paths
 *
 * A missing file, broken JSON or a bad score prints a short error and sets
 * exit code 1 instead of dumping a stack trace.
 */
const fs = require('node:fs');
const path = require('node:path');

const BOUNDARIES = [
  { grade: 'A', minimum: 90 },
  { grade: 'B', minimum: 80 },
  { grade: 'C', minimum: 70 },
  { grade: 'D', minimum: 60 },
  { grade: 'F', minimum: 0 }
];

/** Letter grade for an average. The boundary belongs to the higher grade. */
function letterGrade(average) {
  return BOUNDARIES.find(({ minimum }) => average >= minimum).grade;
}

/** Read and validate the input file. Throws a message meant for the user. */
function readStudents(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`Can't find ${file}`);
    throw error;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    throw new Error(`${path.basename(file)} is not valid JSON (${error.message})`);
  }

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`${path.basename(file)} must be a non-empty array of students`);
  }

  data.forEach((student, index) => {
    const n = index + 1;
    if (!student || typeof student.name !== 'string' || !student.name.trim()) {
      throw new Error(`Student #${n} needs a non-empty name`);
    }
    if (!Array.isArray(student.scores) || student.scores.length !== 3) {
      throw new Error(`Student #${n} (${student.name}) needs exactly 3 scores`);
    }
    student.scores.forEach((score) => {
      if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) {
        throw new Error(`Student #${n} (${student.name}) has an invalid score: ${JSON.stringify(score)}`);
      }
    });
  });

  return data;
}

/** Average, letter grade, class average and grade counts. */
function buildReport(students) {
  const counts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  let total = 0;
  let scoreCount = 0;

  const rows = students.map((student, index) => {
    const scores = student.scores;
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const grade = letterGrade(average);
    counts[grade] += 1;
    total += scores.reduce((sum, score) => sum + score, 0);
    scoreCount += scores.length;
    return {
      index: index + 1,
      name: student.name.trim(),
      scores,
      average: Number(average.toFixed(2)),
      grade
    };
  });

  return { rows, counts, classAverage: Number((total / scoreCount).toFixed(2)) };
}

/** Draw the table with column widths taken from the longest cell. */
function formatTable(rows) {
  const header = ['#', 'Name', 'Scores', 'Average', 'Grade'];
  const body = rows.map((row) => [
    String(row.index),
    row.name,
    row.scores.join(', '),
    row.average.toFixed(2),
    row.grade
  ]);

  const widths = header.map((title, column) =>
    Math.max(title.length, ...body.map((cells) => cells[column].length))
  );

  const rule = (left, middle, right) =>
    left + widths.map((width) => '─'.repeat(width + 2)).join(middle) + right;

  const line = (cells) =>
    '│' +
    cells
      .map((cell, column) => {
        const numeric = column === 0 || column === 3;
        const padded = numeric ? cell.padStart(widths[column]) : cell.padEnd(widths[column]);
        return ` ${padded} `;
      })
      .join('│') +
    '│';

  return [
    rule('┌', '┬', '┐'),
    line(header),
    rule('├', '┼', '┤'),
    ...body.map(line),
    rule('└', '┴', '┘')
  ].join('\n');
}

function main() {
  const inputFile = process.argv[2]
    ? path.resolve(process.cwd(), process.argv[2])
    : path.join(__dirname, 'students.json');
  const outputFile = process.argv[3]
    ? path.resolve(process.cwd(), process.argv[3])
    : path.join(__dirname, 'grades.json');

  const students = readStudents(inputFile);
  const report = buildReport(students);

  console.log(`\nStudent Grades (${students.length} students)\n`);
  console.log(formatTable(report.rows));

  const counts = Object.entries(report.counts)
    .map(([grade, n]) => `${grade}: ${n}`)
    .join('  ');
  console.log(`\nClass average: ${report.classAverage.toFixed(2)}   ${counts}`);

  const payload = {
    students: report.rows.map(({ name, scores, average, grade }) => ({
      name,
      scores,
      average,
      grade
    })),
    classAverage: report.classAverage,
    gradeCounts: report.counts
  };
  fs.writeFileSync(outputFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Saved to ${path.relative(process.cwd(), outputFile) || path.basename(outputFile)}`);
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
