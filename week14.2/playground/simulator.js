/*
 * Week 14.2 — in-browser simulation of the Express 5 starter in ../api.
 *
 * GitHub Pages can only serve static files, so the task page cannot run the
 * real server. This module reproduces the same pipeline — cors(), the JSON
 * parser, the logger, express.Router, the auth guard, the 404 net and the
 * four-parameter error handler — on a fresh copy of the in-memory store.
 *
 * Mount with:  window.ExpressSim.mount(document.querySelector("[data-api-playground]"))
 */
(function () {
  "use strict";

  var STATUS_TEXT = {
    200: "OK",
    201: "Created",
    204: "No Content",
    400: "Bad Request",
    401: "Unauthorized",
    404: "Not Found",
    500: "Internal Server Error"
  };

  function seed() {
    return {
      users: [
        { id: 1, name: "Alice", email: "alice@example.com" },
        { id: 2, name: "Bob", email: "bob@example.com" }
      ],
      posts: [{ id: 1, title: "First post", body: "Hello from Express", authorId: 1 }],
      nextUserId: 3,
      nextPostId: 2
    };
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function splitPath(raw) {
    var path = String(raw || "").trim();
    if (path.charAt(0) !== "/") path = "/" + path;
    var q = path.indexOf("?");
    var pathname = q === -1 ? path : path.slice(0, q);
    var query = {};
    if (q !== -1) {
      new URLSearchParams(path.slice(q + 1)).forEach(function (value, key) {
        query[key] = value;
      });
    }
    return { pathname: pathname, query: query, full: path };
  }

  function findById(list, id) {
    var wanted = Number.parseInt(id, 10);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === wanted) return { index: i, item: list[i] };
    }
    return null;
  }

  /* ---------------------------------------------------------------- */
  /* The simulated pipeline.                                           */
  /* ---------------------------------------------------------------- */
  function run(sim, req) {
    var trace = [];
    var headers = { Vary: "Origin" };
    var parsed = splitPath(req.path);
    var status = 200;
    var body;
    var hasBody = false;

    function step(name, note, kind) {
      trace.push({ name: name, note: note, kind: kind || "pass" });
    }

    function finish() {
      if (!hasBody) body = undefined;
      return {
        status: status,
        statusText: STATUS_TEXT[status] || "Unknown",
        headers: headers,
        body: hasBody ? body : undefined,
        trace: trace,
        ms: status === 500 ? 4 : 1
      };
    }

    function json(code, value) {
      status = code;
      hasBody = true;
      body = value;
      headers["Content-Type"] = "application/json; charset=utf-8";
      return finish();
    }

    /* 1. cors() ---------------------------------------------------- */
    headers["Access-Control-Allow-Origin"] = "*";
    step("cors()", "adds Access-Control-Allow-Origin for the browser", "pass");

    if (req.method === "OPTIONS") {
      headers["Access-Control-Allow-Methods"] = "GET,HEAD,PUT,PATCH,POST,DELETE";
      headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
      status = 204;
      step(
        "preflight answered",
        "cors() ends the OPTIONS request with 204 and the Allow-* headers — the JSON parser, the logger and the routes never run",
        "pass"
      );
      return finish();
    }

    /* 2. express.json() -------------------------------------------- */
    var raw = String(req.body || "").trim();
    if (raw === "") {
      step(
        "express.json()",
        req.method === "GET" || req.method === "DELETE"
          ? "no request body to parse"
          : "no body sent — req.body stays an empty object (Express 5: undefined without the parser)",
        "skip"
      );
    } else {
      try {
        parsed.json = JSON.parse(raw);
        step("express.json()", "valid JSON → req.body is now an object", "pass");
      } catch (err) {
        step(
          "express.json()",
          "malformed JSON → body-parser throws a 400 error; the logger and every route are skipped",
          "stop"
        );
        step(
          "errorHandler(err, req, res, next)",
          "err.status is 400, so it answers { error: \"Invalid JSON body\" } — the four parameters are what mark it as an error handler",
          "error"
        );
        headers["X-Powered-By"] = "Express";
        return json(400, { error: "Invalid JSON body" });
      }
    }

    /* 3. logger() -------------------------------------------------- */
    step("logger()", "logs " + req.method + " " + parsed.full + ", then calls next()", "pass");

    /* 4. routing --------------------------------------------------- */
    var pathname = parsed.pathname;

    // GET /api/health
    if (req.method === "GET" && pathname === "/api/health") {
      headers["X-Powered-By"] = "Express";
      step('app.get("/api/health")', "the handler ends the response itself", "pass");
      step("logger finish", "res.on('finish') logs -> 200", "pass");
      return json(200, { status: "ok", uptime: 1.23 });
    }

    // GET /api/private
    if (req.method === "GET" && pathname === "/api/private") {
      step(
        'app.get("/api/private", requireAuth, handler)',
        "route matched — the guard runs before the handler",
        "pass"
      );
      var token = req.token ? "Bearer demo-token" : "";
      if (token !== "Bearer demo-token") {
        headers["X-Powered-By"] = "Express";
        step(
          "requireAuth()",
          "no Authorization: Bearer demo-token header → 401 and next() is never called, so the handler is skipped",
          "stop"
        );
        step("logger finish", "res.on('finish') logs -> 401", "pass");
        return json(401, { error: "Unauthorized" });
      }
      step("requireAuth()", "token matches → next()", "pass");
      headers["X-Powered-By"] = "Express";
      step("handler", "sends the protected JSON", "pass");
      step("logger finish", "res.on('finish') logs -> 200", "pass");
      return json(200, { user: "Alice", secret: "admin data" });
    }

    // GET /api/crash
    if (req.method === "GET" && pathname === "/api/crash") {
      headers["X-Powered-By"] = "Express";
      step('app.get("/api/crash")', "the async handler throws with no try/catch", "stop");
      step(
        "errorHandler(err, req, res, next)",
        "Express 5 forwards the rejected promise automatically → 500 (Express 4 would leave it unhandled and Node would exit)",
        "error"
      );
      step("logger finish", "res.on('finish') logs -> 500", "pass");
      return json(500, { error: "Example async failure" });
    }

    // Users collection
    var usersMatch = /^\/api\/users$/.exec(pathname);
    if (usersMatch) {
      if (req.method === "GET") {
        headers["X-Powered-By"] = "Express";
        step('usersRouter → router.get("/")', "read the collection", "pass");
        var limit = Number.parseInt(parsed.query.limit, 10);
        var list = sim.users;
        if (Number.isFinite(limit) && limit > 0) {
          list = sim.users.slice(0, limit);
          step("query string", "?limit=" + parsed.query.limit + " → the handler slices the array to " + list.length + " item(s)", "pass");
        }
        step("logger finish", "res.on('finish') logs -> 200", "pass");
        return json(200, clone(list));
      }
      if (req.method === "POST") {
        headers["X-Powered-By"] = "Express";
        step('usersRouter → router.post("/")', "create a resource", "pass");
        var payload = parsed.json || {};
        if (!payload.name || !payload.email) {
          step("validation", "name and email are required → 400; nothing was added to the store", "stop");
          step("logger finish", "res.on('finish') logs -> 400", "pass");
          return json(400, { error: "name and email are required" });
        }
        var user = { id: sim.nextUserId, name: payload.name, email: payload.email };
        sim.nextUserId += 1;
        sim.users.push(user);
        step("validation passed", "new object pushed with id " + user.id + " → 201 Created", "pass");
        step("logger finish", "res.on('finish') logs -> 201", "pass");
        return json(201, clone(user));
      }
    }

    // One user
    var oneMatch = /^\/api\/users\/([^/]+)$/.exec(pathname);
    if (oneMatch) {
      var id = oneMatch[1];
      headers["X-Powered-By"] = "Express";
      var found = findById(sim.users, id);

      if (req.method === "GET") {
        step('usersRouter → router.get("/:id")', "req.params.id is the string \"" + id + "\"", "pass");
        if (!found) {
          step("handler", "no user with that id → 404 JSON", "stop");
          step("logger finish", "res.on('finish') logs -> 404", "pass");
          return json(404, { error: "User not found" });
        }
        step("handler", "user found → 200", "pass");
        step("logger finish", "res.on('finish') logs -> 200", "pass");
        return json(200, clone(found.item));
      }

      if (req.method === "PUT") {
        step('usersRouter → router.put("/:id")', "PUT replaces the whole resource", "pass");
        if (!found) {
          step("handler", "no user with that id → 404 JSON", "stop");
          step("logger finish", "res.on('finish') logs -> 404", "pass");
          return json(404, { error: "User not found" });
        }
        var replacement = Object.assign({ id: Number.parseInt(id, 10) }, clone(parsed.json || {}));
        sim.users[found.index] = replacement;
        step("handler", "the body replaces the old object: fields you did not send are gone", "pass");
        step("logger finish", "res.on('finish') logs -> 200", "pass");
        return json(200, clone(replacement));
      }

      if (req.method === "PATCH") {
        step('usersRouter → router.patch("/:id")', "PATCH merges the sent fields", "pass");
        if (!found) {
          step("handler", "no user with that id → 404 JSON", "stop");
          step("logger finish", "res.on('finish') logs -> 404", "pass");
          return json(404, { error: "User not found" });
        }
        var patch = parsed.json || {};
        Object.keys(patch).forEach(function (key) {
          found.item[key] = patch[key];
        });
        step("handler", "Object.assign keeps the fields that were not sent", "pass");
        step("logger finish", "res.on('finish') logs -> 200", "pass");
        return json(200, clone(found.item));
      }

      if (req.method === "DELETE") {
        step('usersRouter → router.delete("/:id")', "remove the resource", "pass");
        if (!found) {
          step("handler", "no user with that id → 404 JSON", "stop");
          step("logger finish", "res.on('finish') logs -> 404", "pass");
          return json(404, { error: "User not found" });
        }
        sim.users.splice(found.index, 1);
        step("handler", "splice removes it → 204 No Content, so no body", "pass");
        step("logger finish", "res.on('finish') logs -> 204", "pass");
        status = 204;
        headers["X-Powered-By"] = "Express";
        return finish();
      }
    }

    // Posts collection
    if (req.method === "GET" && pathname === "/api/posts") {
      headers["X-Powered-By"] = "Express";
      step('postsRouter → router.get("/")', "the second resource, same router pattern", "pass");
      step("logger finish", "res.on('finish') logs -> 200", "pass");
      return json(200, clone(sim.posts));
    }
    if (req.method === "POST" && pathname === "/api/posts") {
      headers["X-Powered-By"] = "Express";
      step('postsRouter → router.post("/")', "create a post", "pass");
      var postBody = parsed.json || {};
      if (!postBody.title) {
        step("validation", "title is required → 400", "stop");
        step("logger finish", "res.on('finish') logs -> 400", "pass");
        return json(400, { error: "title is required" });
      }
      var post = {
        id: sim.nextPostId,
        title: postBody.title,
        body: postBody.body || "",
        authorId: postBody.authorId || null
      };
      sim.nextPostId += 1;
      sim.posts.push(post);
      step("handler", "created with id " + post.id + " → 201", "pass");
      step("logger finish", "res.on('finish') logs -> 201", "pass");
      return json(201, clone(post));
    }
    var postOne = /^\/api\/posts\/([^/]+)$/.exec(pathname);
    if (req.method === "GET" && postOne) {
      headers["X-Powered-By"] = "Express";
      var postFound = findById(sim.posts, postOne[1]);
      step('postsRouter → router.get("/:id")', "route matched", "pass");
      if (!postFound) {
        step("handler", "no post with that id → 404 JSON", "stop");
        step("logger finish", "res.on('finish') logs -> 404", "pass");
        return json(404, { error: "Post not found" });
      }
      step("handler", "post found → 200", "pass");
      step("logger finish", "res.on('finish') logs -> 200", "pass");
      return json(200, clone(postFound.item));
    }

    /* 5. 404 ------------------------------------------------------- */
    headers["X-Powered-By"] = "Express";
    step(
      "router match",
      "no route accepts " + req.method + " " + pathname + ", so the pipeline falls through",
      "skip"
    );
    step(
      "notFound(req, res)",
      "answers 404 JSON for an unknown path — it is registered after all the routes",
      "stop"
    );
    step("logger finish", "res.on('finish') logs -> 404", "pass");
    return json(404, { error: "Route not found", path: parsed.full });
  }

  /* ---------------------------------------------------------------- */
  /* Small DOM helper.                                                 */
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

  /* ---------------------------------------------------------------- */
  /* Presets.                                                          */
  /* ---------------------------------------------------------------- */
  var PRESETS = [
    {
      label: "GET /api/users",
      kind: "read",
      method: "GET",
      path: "/api/users",
      body: "",
      token: false,
      note: "the whole collection"
    },
    {
      label: "GET /api/users/1",
      kind: "read",
      method: "GET",
      path: "/api/users/1",
      body: "",
      token: false
    },
    {
      label: "GET /api/users/99",
      kind: "read",
      method: "GET",
      path: "/api/users/99",
      body: "",
      token: false
    },
    {
      label: "POST create → 201",
      kind: "write",
      method: "POST",
      path: "/api/users",
      body: '{\n  "name": "Cara",\n  "email": "cara@example.com"\n}',
      token: false
    },
    {
      label: "POST invalid → 400",
      kind: "write",
      method: "POST",
      path: "/api/users",
      body: '{\n  "name": "No Email"\n}',
      token: false
    },
    {
      label: "PUT replace",
      kind: "write",
      method: "PUT",
      path: "/api/users/1",
      body: '{\n  "name": "Alice Updated"\n}',
      token: false
    },
    {
      label: "PATCH merge",
      kind: "write",
      method: "PATCH",
      path: "/api/users/2",
      body: '{\n  "name": "Bobby"\n}',
      token: false
    },
    {
      label: "DELETE → 204",
      kind: "danger",
      method: "DELETE",
      path: "/api/users/1",
      body: "",
      token: false
    },
    {
      label: "401 without token",
      kind: "auth",
      method: "GET",
      path: "/api/private",
      body: "",
      token: false
    },
    {
      label: "200 with token",
      kind: "auth",
      method: "GET",
      path: "/api/private",
      body: "",
      token: true
    },
    {
      label: "Async crash → 500",
      kind: "danger",
      method: "GET",
      path: "/api/crash",
      body: "",
      token: false
    },
    {
      label: "Malformed JSON → 400",
      kind: "danger",
      method: "POST",
      path: "/api/users",
      body: '{"name": ',
      token: false
    },
    {
      label: "Unknown route → 404",
      kind: "danger",
      method: "GET",
      path: "/api/nope",
      body: "",
      token: false
    },
    {
      label: "OPTIONS preflight → 204",
      kind: "read",
      method: "OPTIONS",
      path: "/api/users",
      body: "",
      token: false
    }
  ];

  /* ---------------------------------------------------------------- */
  /* Mount.                                                            */
  /* ---------------------------------------------------------------- */
  function mount(root) {
    if (!root || root.getAttribute("data-pg-ready") === "true") return;
    root.setAttribute("data-pg-ready", "true");

    var sim = seed();
    var stamp = "pg" + Math.random().toString(36).slice(2, 7);
    var id = {
      method: stamp + "-method",
      path: stamp + "-path",
      body: stamp + "-body",
      token: stamp + "-token",
      response: stamp + "-response",
      trace: stamp + "-trace",
      notice: stamp + "-notice"
    };

    root.className = "pg";
    root.innerHTML = "";

    /* Presets ------------------------------------------------------ */
    var presets = el("div", "pg-presets");
    presets.appendChild(el("p", "pg-presets-label", "Try a request"));
    var chips = el("div", "pg-chips");
    PRESETS.forEach(function (preset) {
      var button = el("button", "pg-chip", preset.label);
      button.type = "button";
      button.dataset.kind = preset.kind;
      button.addEventListener("click", function () {
        form.method.value = preset.method;
        form.path.value = preset.path;
        form.body.value = preset.body;
        form.token.checked = preset.token;
        send();
        form.path.focus();
      });
      chips.appendChild(button);
    });
    presets.appendChild(chips);
    root.appendChild(presets);

    /* Request form ------------------------------------------------- */
    var form = el("form", "pg-request");
    form.setAttribute("novalidate", "");

    var line = el("div", "pg-line");

    var methodField = el("div", "pg-field");
    var methodLabel = el("label", "pg-label", "Method");
    methodLabel.htmlFor = id.method;
    var select = el("select", "pg-method");
    select.id = id.method;
    select.name = "method";
    ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].forEach(function (verb) {
      var option = el("option", null, verb);
      option.value = verb;
      select.appendChild(option);
    });
    methodField.appendChild(methodLabel);
    methodField.appendChild(select);
    line.appendChild(methodField);

    var pathField = el("div", "pg-field pg-path-field");
    var pathLabel = el("label", "pg-label", "URL path (query string allowed)");
    pathLabel.htmlFor = id.path;
    var pathInput = el("input", "pg-path");
    pathInput.id = id.path;
    pathInput.name = "path";
    pathInput.type = "text";
    pathInput.value = "/api/users";
    pathInput.autocomplete = "off";
    pathInput.spellcheck = false;
    pathInput.setAttribute("aria-describedby", id.notice);
    pathField.appendChild(pathLabel);
    pathField.appendChild(pathInput);
    line.appendChild(pathField);

    var sendWrap = el("div", "pg-send-wrap");
    var sendLabel = el("span", "pg-label", "Action");
    var sendButton = el("button", "pg-send", "Send");
    sendButton.type = "submit";
    sendWrap.appendChild(sendLabel);
    sendWrap.appendChild(sendButton);
    line.appendChild(sendWrap);
    form.appendChild(line);

    var bodyRow = el("div", "pg-body-row");
    var bodyField = el("div", "pg-field");
    var bodyLabel = el("label", "pg-label", "JSON body — POST, PUT or PATCH");
    bodyLabel.htmlFor = id.body;
    var bodyInput = el("textarea", "pg-body");
    bodyInput.id = id.body;
    bodyInput.name = "body";
    bodyInput.rows = 3;
    bodyInput.spellcheck = false;
    bodyInput.placeholder = '{\n  "name": "Cara",\n  "email": "cara@example.com"\n}';
    bodyField.appendChild(bodyLabel);
    bodyField.appendChild(bodyInput);
    bodyRow.appendChild(bodyField);

    var tokenWrap = el("label", "pg-token");
    var tokenInput = el("input");
    tokenInput.type = "checkbox";
    tokenInput.id = id.token;
    tokenInput.name = "token";
    tokenWrap.htmlFor = id.token;
    tokenWrap.appendChild(tokenInput);
    var tokenText = el("span");
    tokenText.appendChild(document.createTextNode("Send "));
    tokenText.appendChild(el("code", null, "Authorization: Bearer demo-token"));
    tokenWrap.appendChild(tokenText);
    bodyRow.appendChild(tokenWrap);
    form.appendChild(bodyRow);

    var hint = el(
      "p",
      "pg-hint",
      "Requests run against a fresh copy of the in-memory store. Refresh the page to reset it. Nothing leaves the browser."
    );
    hint.id = id.notice;
    form.appendChild(hint);
    root.appendChild(form);

    /* Response + trace --------------------------------------------- */
    var grid = el("div", "pg-grid");

    var responsePanel = el("section", "pg-panel");
    responsePanel.setAttribute("aria-labelledby", id.response);
    var responseTitle = el("h3", null, "Response");
    responseTitle.id = id.response;
    responsePanel.appendChild(responseTitle);

    var statusLine = el("p", "pg-status");
    statusLine.setAttribute("role", "status");
    statusLine.setAttribute("aria-live", "polite");
    var statusChip = el("span", "pg-status-code is-idle", "Waiting");
    var statusText = el("span", null, "Choose a preset or send a request.");
    statusLine.appendChild(statusChip);
    statusLine.appendChild(statusText);
    responsePanel.appendChild(statusLine);

    var headersList = el("dl", "pg-headers");
    responsePanel.appendChild(headersList);

    var bodyOut = el("pre", "pg-body-out is-empty", "The response body appears here.");
    responsePanel.appendChild(bodyOut);
    grid.appendChild(responsePanel);

    var tracePanel = el("section", "pg-panel");
    var traceId = stamp + "-trace-h";
    tracePanel.setAttribute("aria-labelledby", traceId);
    var traceTitle = el("h3", null, "Middleware trace");
    traceTitle.id = traceId;
    tracePanel.appendChild(traceTitle);
    var traceList = el("ol", "pg-trace");
    traceList.id = id.trace;
    traceList.appendChild(el("li", "pg-step is-skip", "The cors() → express.json() → logger() pipeline appears here."));
    tracePanel.appendChild(traceList);
    grid.appendChild(tracePanel);

    root.appendChild(grid);

    /* Footer ------------------------------------------------------- */
    var foot = el("div", "pg-foot");
    var reset = el("button", "pg-reset", "Reset the data store");
    reset.type = "button";
    reset.addEventListener("click", function () {
      sim = seed();
      statusChip.className = "pg-status-code is-idle";
      statusChip.textContent = "Reset";
      statusText.textContent = "The store is back to Alice and Bob.";
      headersList.innerHTML = "";
      bodyOut.className = "pg-body-out is-empty";
      bodyOut.textContent = "Send a request to see the JSON response.";
      traceList.innerHTML = "";
      traceList.appendChild(
        el("li", "pg-step is-skip", "The pipeline trace will appear on the next request.")
      );
    });
    var note = el("p", "pg-note");
    note.appendChild(
      document.createTextNode("Simulation of the Express 5 starter in ")
    );
    note.appendChild(el("code", null, "week14.2/api"));
    note.appendChild(
      document.createTextNode(
        ". Real Express also adds Date, ETag and Content-Length headers."
      )
    );
    foot.appendChild(reset);
    foot.appendChild(note);
    root.appendChild(foot);

    /* Render ------------------------------------------------------- */
    function renderHeaders(headers) {
      headersList.innerHTML = "";
      Object.keys(headers).forEach(function (key) {
        var row = el("div");
        row.appendChild(el("dt", null, key));
        row.appendChild(el("dd", null, headers[key]));
        headersList.appendChild(row);
      });
    }

    function renderTrace(trace) {
      traceList.innerHTML = "";
      trace.forEach(function (item) {
        var li = el("li", "pg-step is-" + item.kind);
        li.appendChild(el("span", "pg-step-dot"));
        var name = el("span", "pg-step-name", item.name);
        li.appendChild(name);
        if (item.note) li.appendChild(el("span", "pg-step-note", item.note));
        traceList.appendChild(li);
      });
    }

    function send() {
      var request = {
        method: form.method.value,
        path: form.path.value,
        body: form.body.value,
        token: form.token.checked
      };
      var result = run(sim, request);

      statusChip.className = "pg-status-code is-" + String(result.status).charAt(0) + "xx";
      statusChip.textContent = "HTTP " + result.status;
      statusText.textContent = result.statusText + " · " + result.ms + " ms simulated";


      renderHeaders(result.headers);

      if (result.body === undefined) {
        bodyOut.className = "pg-body-out is-empty";
        bodyOut.textContent = "(no body — 204 No Content)";
      } else {
        bodyOut.className = "pg-body-out";
        bodyOut.textContent = pretty(result.body);
      }

      renderTrace(result.trace);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      send();
    });

    send();
  }

  window.ExpressSim = { mount: mount };

  function boot() {
    var roots = document.querySelectorAll("[data-api-playground]");
    for (var i = 0; i < roots.length; i += 1) mount(roots[i]);
  }

  // Both host pages load this script at the end of <body>, after the mount
  // point, so the simulator can render before the first paint. That keeps
  // Cumulative Layout Shift at zero instead of pushing the page down later.
  if (document.readyState === "loading" && !document.querySelector("[data-api-playground]")) {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
