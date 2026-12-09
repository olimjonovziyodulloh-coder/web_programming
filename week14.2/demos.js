/*
 * Week 14.2 — interactive demos for the Node.js page.
 *
 *   [data-node-server]  simulates week14.2/node-lab/server.js
 *   [data-grade-calc]   mirrors week14.2/grade-calculator/grades.js
 *   [data-ex-demo]      prints the output of the four exercise scripts
 *
 * Everything runs in the browser; nothing is uploaded.
 */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- */
  /* Helpers                                                           */
  /* ---------------------------------------------------------------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pretty(value) {
    return JSON.stringify(value, null, 2);
  }

  function button(label, className, onClick) {
    var b = el("button", className || "nd-chip", label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  /* ---------------------------------------------------------------- */
  /* 1. Server simulator                                               */
  /* ---------------------------------------------------------------- */
  var LAB_DATA = {
    course: "Web Programming K0126_002",
    week: "14.2",
    topic: "Introduction to Node.js",
    server: "node-lab",
    version: "1.0.0",
    routes: ["/", "/time", "/data"],
    author: "Olimjonov Ziyodulloh",
    studentId: "202537557"
  };

  function mountServer(root) {
    if (!root || root.getAttribute("data-ready") === "true") return;
    root.setAttribute("data-ready", "true");
    root.className = "nd";
    root.innerHTML = "";

    var intro = el(
      "p",
      "nd-muted",
      "Click a route. The panel shows the status line, the headers the server sets and the response body."
    );
    intro.style.cssText = "margin:0;font-size:12.5px;color:#a8a29b";
    root.appendChild(intro);

    var chips = el("div", "nd-chips");

    var board = el("div", "nd-board");
    var left = el("section", "nd-panel");
    var leftTitle = el("h4", null, "Requests");
    left.appendChild(leftTitle);
    var routes = el("div", "nd-routes");

    var right = el("section", "nd-panel");
    var rightTitle = el("h4", null, "Response");
    right.appendChild(rightTitle);

    var statusLine = el("p", "nd-status");
    statusLine.setAttribute("role", "status");
    statusLine.setAttribute("aria-live", "polite");
    var statusChip = el("span", "nd-status-code is-idle", "Waiting");
    var statusText = el("span", null, "No request sent yet.");
    statusLine.appendChild(statusChip);
    statusLine.appendChild(statusText);
    right.appendChild(statusLine);

    var headers = el("dl", "nd-headers");
    right.appendChild(headers);

    var out = el("pre", "nd-out is-empty", "The response body appears here.");
    right.appendChild(out);

    var crashBox = el("div", "nd-crash");
    crashBox.hidden = true;
    right.appendChild(crashBox);

    board.appendChild(left);
    board.appendChild(right);

    var modes = [
      { label: "GET /", note: "text", run: home },
      { label: "GET /time", note: "JSON clock", run: time },
      { label: "GET /data", note: "fs.readFile", run: data },
      { label: "GET /other", note: "404", run: missing, danger: false },
      { label: "GET /time?x=1", note: "query string ignored", run: queryTime },
      { label: "Buggy server", note: "writeHead twice", run: crash, danger: true }
    ];

    modes.forEach(function (mode) {
      var b = button(mode.label, "nd-route", function () {
        mode.run();
      });
      if (mode.danger) b.classList.add("is-danger");
      b.appendChild(el("span", null, mode.note));
      routes.appendChild(b);
    });

    left.appendChild(routes);
    root.appendChild(board);

    function reset() {
      headers.innerHTML = "";
      headers.hidden = false;
      out.hidden = false;
      crashBox.hidden = true;
      statusChip.className = "nd-status-code is-idle";
      statusChip.textContent = "Waiting";
    }

    function show(code, text, bodyText, type) {
      reset();
      statusChip.className =
        "nd-status-code is-" + String(code).charAt(0) + "xx";
      statusChip.textContent = "HTTP " + code;
      statusText.textContent = text;
      headers.appendChild(row("Content-Type", type));
      headers.appendChild(row("Content-Length", bodyText.length + " (bytes)"));
      out.className = "nd-out";
      out.textContent = bodyText;
    }

    function row(key, value) {
      var wrap = el("div");
      wrap.appendChild(el("dt", null, key));
      wrap.appendChild(el("dd", null, value));
      return wrap;
    }

    function home() {
      show(200, "OK · text/plain", "Welcome to my Node.js server!", "text/plain; charset=utf-8");
    }

    function time() {
      show(
        200,
        "OK · application/json",
        pretty({ time: new Date().toISOString() }),
        "application/json; charset=utf-8"
      );
    }

    function queryTime() {
      time();
      statusText.textContent = "OK · /time?x=1 still matches /time (pathname, not req.url)";
    }

    function data() {
      show(
        200,
        "OK · application/json",
        pretty(LAB_DATA),
        "application/json; charset=utf-8"
      );
    }

    function missing() {
      show(404, "Not Found · text/plain", "Not Found", "text/plain; charset=utf-8");
    }

    function crash() {
      reset();
      statusChip.className = "nd-status-code is-5xx";
      statusChip.textContent = "CRASHED";
      statusText.textContent = "The process exited";
      headers.hidden = true;
      out.hidden = true;
      crashBox.hidden = false;
      crashBox.textContent =
        "Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers after they are sent to the client\n" +
        "    at ServerResponse.writeHead (node:_http_server)\n" +
        "    at Server.<anonymous> (server-buggy.js:8:9)\n" +
        "\n" +
        "// writeHead(200) already sent the headers, then writeHead(404) threw.\n" +
        "// Nothing caught it, so the whole server stopped.";
    }

    // Start with GET / so the panel is never empty.
    home();
  }

  /* ---------------------------------------------------------------- */
  /* 2. Grade calculator                                               */
  /* ---------------------------------------------------------------- */
  var SAMPLE = [
    { name: "Alice Kim", scores: [94, 88, 91] },
    { name: "Ben Lee", scores: [79, 84, 81] },
    { name: "Cara Park", scores: [73, 69, 76] },
    { name: "Dane Choi", scores: [62, 66, 59] },
    { name: "Elena Han", scores: [48, 55, 61] }
  ];

  var PRESETS = [
    { label: "Sample class", data: SAMPLE },
    {
      label: "89.99 vs 90",
      data: [
        { name: "Edge", scores: [89.99, 89.99, 89.99] },
        { name: "Exact", scores: [90, 90, 90] }
      ]
    },
    { label: "Bad score", data: [{ name: "Test", scores: [90, 105, 100] }] },
    { label: "Missing name", data: [{ name: "", scores: [80, 80, 80] }] }
  ];

  function letterGrade(average) {
    if (average >= 90) return "A";
    if (average >= 80) return "B";
    if (average >= 70) return "C";
    if (average >= 60) return "D";
    return "F";
  }

  function mountGrades(root) {
    if (!root || root.getAttribute("data-ready") === "true") return;
    root.setAttribute("data-ready", "true");
    root.className = "nd";
    root.innerHTML = "";

    var state = clone(SAMPLE);
    var lastRun = "";

    var wrap = el("div", "gc");

    /* Presets */
    var presets = el("div", "nd-chips");
    PRESETS.forEach(function (preset) {
      presets.appendChild(
        button(preset.label, "nd-chip", function () {
          state = clone(preset.data);
          renderTable();
          update();
          message.textContent = "Loaded the “" + preset.label + "” example.";
        })
      );
    });
    wrap.appendChild(presets);

    /* Toolbar */
    var toolbar = el("div", "gc-toolbar");
    var runBtn = button("Run grades.js", "gc-btn is-primary", run);
    var addBtn = button("+ Add student", "gc-btn", function () {
      state.push({ name: "New student", scores: [70, 70, 70] });
      renderTable();
      update();
      var inputs = tbody.querySelectorAll(".gc-name");
      if (inputs.length) inputs[inputs.length - 1].focus();
    });
    var resetBtn = button("Reset sample", "gc-btn is-quiet", function () {
      state = clone(SAMPLE);
      renderTable();
      update();
      message.textContent = "Back to the five sample students.";
    });
    var dlStudents = button("Download students.json", "gc-btn", function () {
      download("students.json", JSON.stringify(state.map(function (s) {
        return { name: s.name, scores: s.scores };
      }), null, 2) + "\n");
    });
    var dlGrades = button("Download grades.json", "gc-btn", function () {
      var report = compute();
      if (!report) {
        message.textContent = "Fix the highlighted fields before downloading grades.json.";
        return;
      }
      download("grades.json", JSON.stringify(report.payload, null, 2) + "\n");
    });
    toolbar.appendChild(runBtn);
    toolbar.appendChild(addBtn);
    toolbar.appendChild(resetBtn);
    toolbar.appendChild(dlStudents);
    toolbar.appendChild(dlGrades);
    wrap.appendChild(toolbar);

    /* Editable table */
    var scroll = el("div", "gc-scroll");
    var table = el("table", "gc-table");
    var thead = el("thead");
    var headRow = el("tr");
    ["#", "Name", "Score 1", "Score 2", "Score 3", ""].forEach(function (title, i) {
      var th = el("th", null, title);
      th.scope = "col";
      if (i === 5) th.appendChild(el("span", "sr-only", "Remove"));
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = el("tbody");
    table.appendChild(tbody);
    scroll.appendChild(table);
    wrap.appendChild(scroll);

    var message = el("p", "gc-msg");
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    wrap.appendChild(message);

    /* Summary */
    var summary = el("div", "gc-summary");
    var sumStudents = summaryCard("Students");
    var sumAverage = summaryCard("Class average");
    var sumPassing = summaryCard("Passing (≥ 60)");
    summary.appendChild(sumStudents.box);
    summary.appendChild(sumAverage.box);
    summary.appendChild(sumPassing.box);
    wrap.appendChild(summary);

    /* Results */
    var results = el("table", "gc-results");
    var rThead = el("thead");
    var rHead = el("tr");
    ["Student", "Average", "Grade"].forEach(function (t) {
      var th = el("th", null, t);
      th.scope = "col";
      rHead.appendChild(th);
    });
    rThead.appendChild(rHead);
    results.appendChild(rThead);
    var rBody = el("tbody");
    results.appendChild(rBody);
    wrap.appendChild(results);

    var counts = el("p", "gc-msg", "Grade counts appear after a run.");
    wrap.appendChild(counts);

    /* CLI console */
    var consoleTitle = el("p", "gc-msg", "Terminal output");
    consoleTitle.style.cssText = "margin:0;font-family:Rajdhani,Arial Narrow,Arial,sans-serif;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#b8924f;font-size:11px";
    var consoleOut = el("pre", "ex-console", "Press “Run grades.js” to print the CLI table.");
    wrap.appendChild(consoleTitle);
    wrap.appendChild(consoleOut);

    root.appendChild(wrap);

    /* ---- rendering ---- */
    function summaryCard(label) {
      var box = el("div", "gc-sum");
      box.appendChild(el("span", null, label));
      var strong = el("strong", null, "—");
      box.appendChild(strong);
      return { box: box, value: strong };
    }

    function renderTable() {
      tbody.innerHTML = "";
      state.forEach(function (student, index) {
        var tr = el("tr");

        tr.appendChild(el("td", null, String(index + 1)));

        var nameCell = el("td");
        var nameInput = el("input", "gc-name");
        nameInput.type = "text";
        nameInput.value = student.name;
        nameInput.setAttribute("aria-label", "Student " + (index + 1) + " name");
        nameInput.addEventListener("input", function () {
          student.name = nameInput.value;
          update();
        });
        nameCell.appendChild(nameInput);
        tr.appendChild(nameCell);

        for (var s = 0; s < 3; s += 1) {
          var scoreCell = el("td");
          var scoreInput = el("input");
          scoreInput.type = "text";
          scoreInput.inputMode = "decimal";
          scoreInput.value = String(student.scores[s]);
          scoreInput.setAttribute(
            "aria-label",
            "Student " + (index + 1) + " score " + (s + 1)
          );
          (function (slot, input) {
            input.addEventListener("input", function () {
              student.scores[slot] = input.value;
              update();
            });
          })(s, scoreInput);
          scoreCell.appendChild(scoreInput);
          tr.appendChild(scoreCell);
        }

        var action = el("td");
        var remove = button("×", "gc-remove", function () {
          state.splice(index, 1);
          renderTable();
          update();
        });
        remove.setAttribute("aria-label", "Remove student " + (index + 1));
        action.appendChild(remove);
        tr.appendChild(action);

        tbody.appendChild(tr);
      });
    }

    function validate() {
      var problems = [];
      var rows = [];
      var total = 0;
      var scoreCount = 0;
      var gradeCounts = { A: 0, B: 0, C: 0, D: 0, F: 0 };

      var inputs = tbody.querySelectorAll("input");
      inputs.forEach(function (input) {
        input.removeAttribute("aria-invalid");
      });

      if (state.length === 0) {
        problems.push("Add at least one student.");
        return { problems: problems, rows: rows };
      }

      state.forEach(function (student, index) {
        var n = index + 1;
        var name = String(student.name || "").trim();
        var nameInput = tbody.querySelectorAll(".gc-name")[index];
        if (!name) {
          problems.push("Student #" + n + " needs a non-empty name.");
          if (nameInput) nameInput.setAttribute("aria-invalid", "true");
        }

        var scores = [];
        for (var s = 0; s < 3; s += 1) {
          var raw = String(student.scores[s]).trim();
          var value = Number(raw);
          var scoreInput = tbody.querySelectorAll("tr")[index]
            ? tbody.querySelectorAll("tr")[index].querySelectorAll("input")[s + 1]
            : null;
          if (raw === "" || !Number.isFinite(value) || value < 0 || value > 100) {
            problems.push(
              "Student #" + n + " (" + (name || "no name") + ") has an invalid score: " +
              JSON.stringify(raw) + " — use a number from 0 to 100."
            );
            if (scoreInput) scoreInput.setAttribute("aria-invalid", "true");
          } else {
            scores.push(value);
          }
        }

        if (scores.length === 3) {
          var exact = (scores[0] + scores[1] + scores[2]) / 3;
          var grade = letterGrade(exact);
          gradeCounts[grade] += 1;
          total += scores[0] + scores[1] + scores[2];
          scoreCount += 3;
          rows.push({
            name: name || "—",
            average: Number(exact.toFixed(2)),
            grade: grade
          });
        }
      });

      return {
        problems: problems,
        rows: rows,
        gradeCounts: gradeCounts,
        classAverage: scoreCount ? Number((total / scoreCount).toFixed(2)) : 0
      };
    }

    function compute() {
      var report = validate();
      if (report.problems.length > 0) return null;
      return {
        rows: report.rows,
        gradeCounts: report.gradeCounts,
        classAverage: report.classAverage,
        payload: {
          students: state.map(function (student, index) {
            return {
              name: String(student.name).trim(),
              scores: student.scores.map(Number),
              average: report.rows[index].average,
              grade: report.rows[index].grade
            };
          }),
          classAverage: report.classAverage,
          gradeCounts: report.gradeCounts
        }
      };
    }

    function update() {
      var report = validate();
      rBody.innerHTML = "";

      if (report.problems.length > 0) {
        message.className = "gc-msg is-error";
        message.textContent = report.problems[0] +
          (report.problems.length > 1 ? " (+" + (report.problems.length - 1) + " more)" : "");
        sumStudents.value.textContent = String(state.length);
        sumAverage.value.textContent = "—";
        sumPassing.value.textContent = "—";
        counts.textContent = "Grade counts appear when every row is valid.";
        var badRow = el("tr");
        var badCell = el("td", null, "Fix the invalid fields to see results.");
        badCell.colSpan = 3;
        badRow.appendChild(badCell);
        rBody.appendChild(badRow);
        return;
      }

      message.className = "gc-msg";
      if (state.length === 0) {
        message.textContent = "Add a student to begin.";
      } else {
        message.textContent =
          "Calculated from the exact average — 89.99 stays a B, 90 is an A.";
      }

      sumStudents.value.textContent = String(report.rows.length);
      sumAverage.value.textContent = report.classAverage.toFixed(2);
      sumPassing.value.textContent = String(
        report.rows.filter(function (r) { return r.average >= 60; }).length
      );

      report.rows.forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(el("td", null, row.name));
        tr.appendChild(el("td", null, row.average.toFixed(2)));
        var gradeCell = el("td");
        var chip = el("span", "gc-grade", row.grade);
        if (row.grade === "A") chip.classList.add("is-a");
        if (row.grade === "F") chip.classList.add("is-f");
        gradeCell.appendChild(chip);
        tr.appendChild(gradeCell);
        rBody.appendChild(tr);
      });

      counts.textContent =
        "Class average " + report.classAverage.toFixed(2) + " · " +
        Object.keys(report.gradeCounts).map(function (g) {
          return g + ": " + report.gradeCounts[g];
        }).join("  ");
    }

    function run() {
      var report = compute();
      if (!report) {
        var problems = validate().problems;
        message.className = "gc-msg is-error";
        message.textContent = problems[0] || "Fix the invalid fields first.";
        consoleOut.textContent = "Error: " + (problems[0] || "invalid input") + "\nexit code 1";
        return;
      }

      update();
      consoleOut.textContent = cliTable(report) +
        "\nClass average: " + report.classAverage.toFixed(2) + "   " +
        Object.keys(report.gradeCounts).map(function (g) {
          return g + ": " + report.gradeCounts[g];
        }).join("  ") +
        "\nSaved to grades.json";
      message.textContent = "Saved to grades.json (simulated). Use the download button for the real file.";
      lastRun = report.payload;
    }

    function cliTable(report) {
      var headers = ["#", "Name", "Scores", "Average", "Grade"];
      var rows = report.rows.map(function (row, index) {
        return [
          String(index + 1),
          row.name,
          state[index].scores.join(", "),
          row.average.toFixed(2),
          row.grade
        ];
      });
      var widths = headers.map(function (h, i) {
        return Math.max.apply(null, [h.length].concat(rows.map(function (r) { return r[i].length; })));
      });
      var rule = function (l, m, r) {
        return l + widths.map(function (w) { return "─".repeat(w + 2); }).join(m) + r;
      };
      var line = function (cells) {
        return "│" + cells.map(function (c, i) {
          var numeric = i === 0 || i === 3;
          return " " + (numeric ? c.padStart(widths[i]) : c.padEnd(widths[i])) + " ";
        }).join("│") + "│";
      };
      return [
        "Student Grades (" + rows.length + " students)",
        "",
        rule("┌", "┬", "┐"),
        line(headers),
        rule("├", "┼", "┤")
      ].concat(rows.map(line)).concat([rule("└", "┴", "┘")]).join("\n");
    }

    function download(filename, text) {
      var blob = new Blob([text], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      message.className = "gc-msg";
      message.textContent = "Downloaded " + filename + ".";
    }

    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }

    renderTable();
    update();
  }

  /* ---------------------------------------------------------------- */
  /* 3. Exercise demos                                                 */
  /* ---------------------------------------------------------------- */
  var EX_OUTPUT = {
    e1: [
      "--- synchronous ---",
      "1. before the read",
      "2. read 67 characters (the process waited)",
      "3. after the read",
      "",
      "--- asynchronous ---",
      "4. before the read",
      "5. after the call — this runs before the file is ready",
      "6. read 67 characters (later, from the promise)",
      "",
      "readFileSync froze the single thread for the whole read.",
      "readFile handed the work to libuv and kept going."
    ].join("\n"),
    e2: [
      "module.exports = { add, multiply }",
      "  math.add(2, 3) = 5",
      "  Object.keys(math) = [ 'add', 'multiply' ]",
      "",
      "exports.add = ... (adds a property)",
      "  viaExports.add(4, 5) = 9",
      "  Object.keys(viaExports) = [ 'add' ]",
      "",
      "exports = { subtract } (reassigns the local variable)",
      "  Object.keys(broken) = []",
      "  broken.subtract = undefined",
      "  → require() returned the untouched module.exports"
    ].join("\n"),
    e3: [
      "Files in week14.2/exercises",
      "",
      "README.md                        1512 bytes",
      "e1-read-file.js                   991 bytes",
      "e3-list-files.js                  894 bytes",
      "e4-gitignore.js                  1926 bytes",
      "sample.txt                         68 bytes",
      "",
      "5 files · 5391 bytes total",
      "",
      "readdirSync returned the names; statSync gave each size.",
      "The e2-modules/ folder was skipped."
    ].join("\n"),
    e4: [
      "Measured: week14.2/node-lab/node_modules",
      "  files: 15",
      "  size:  0.10 MB",
      "",
      "Measured: week15/api/node_modules",
      "  files: 574",
      "  size:  2.24 MB",
      "",
      "Both are rebuilt exactly from package.json + package-lock.json.",
      "Committing them would add thousands of files and OS-specific binaries.",
      "So .gitignore lists node_modules/ and teammates run npm install."
    ].join("\n")
  };

  function mountExercise(root) {
    if (!root || root.getAttribute("data-ready") === "true") return;
    root.setAttribute("data-ready", "true");

    var kind = root.getAttribute("data-ex-demo");
    var output = EX_OUTPUT[kind];
    if (!output) return;

    root.className = "nd ex-wrap";
    root.innerHTML = "";

    var consoleOut = el("pre", "ex-console", "Press “Run” to execute the script.");
    var run = button(
      kind === "e3" ? "Run e3-list-files.js" :
      kind === "e4" ? "Run e4-gitignore.js" :
      kind === "e2" ? "Run e2-modules/index.js" :
      "Run e1-read-file.js",
      "gc-btn is-primary ex-run",
      function () {
        consoleOut.textContent = output;
      }
    );

    root.appendChild(run);
    root.appendChild(consoleOut);
  }

  /* ---------------------------------------------------------------- */
  /* Boot                                                              */
  /* ---------------------------------------------------------------- */
  function boot() {
    var servers = document.querySelectorAll("[data-node-server]");
    for (var i = 0; i < servers.length; i += 1) mountServer(servers[i]);

    var grades = document.querySelectorAll("[data-grade-calc]");
    for (var j = 0; j < grades.length; j += 1) mountGrades(grades[j]);

    var exercises = document.querySelectorAll("[data-ex-demo]");
    for (var k = 0; k < exercises.length; k += 1) mountExercise(exercises[k]);
  }

  if (document.readyState === "loading" && !document.querySelector("[data-node-server]")) {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.NodeLab = { boot: boot };
})();
