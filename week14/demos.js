/* Live demos for Week 14 exercises 1-4 (React 18 UMD, no build step). */
(function () {
  "use strict";

  var h = React.createElement;

  function statusLine(label) {
    return h(
      "p",
      { className: "demo-status", role: "status", "aria-live": "polite" },
      h("span", { className: "demo-spinner", "aria-hidden": "true" }),
      label
    );
  }

  /* ---------------------------------------------------------------- */
  /* Exercise 1 — the effect callback is not async                     */
  /* ---------------------------------------------------------------- */
  function EffectProbe(props) {
    var log = props.log;
    var statusState = React.useState("request in flight\u2026");
    var status = statusState[0];
    var setStatus = statusState[1];

    React.useEffect(
      function () {
        var controller = new AbortController();
        var alive = true;

        log("effect started \u2192 fetch sent");

        fetch("https://jsonplaceholder.typicode.com/posts/1", {
          signal: controller.signal
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
          })
          .then(function () {
            if (!alive) return;
            setStatus("post loaded \u2014 state updated");
            log("request finished \u2192 state updated");
          })
          .catch(function (err) {
            if (!alive || err.name === "AbortError") return;
            setStatus("network error");
            log("request failed: " + err.message);
          });

        return function () {
          alive = false;
          controller.abort();
          log("cleanup ran \u2192 fetch aborted");
        };
      },
      [log]
    );

    return h("p", { className: "demo-live" }, "Component on screen \u00b7 " + status);
  }

  function EffectDemo() {
    var mountedState = React.useState(false);
    var mounted = mountedState[0];
    var setMounted = mountedState[1];

    var linesState = React.useState([]);
    var lines = linesState[0];
    var setLines = linesState[1];

    /* Stable identity: the child effect depends on this function. */
    var logState = React.useState(function () {
      return function (line) {
        setLines(function (prev) {
          return prev.concat(line).slice(-6);
        });
      };
    });
    var log = logState[0];

    return h(
      "div",
      { className: "demo-result" },
      h(
        "div",
        { className: "demo-row" },
        h(
          "button",
          {
            type: "button",
            className: "btn btn-small",
            "aria-controls": "ex1-log",
            onClick: function () {
              if (!mounted) setLines([]);
              setMounted(!mounted);
            }
          },
          mounted ? "Remove the component" : "Mount the component"
        ),
        h("span", { className: "demo-live" }, mounted ? "mounted" : "not mounted")
      ),
      mounted ? h(EffectProbe, { log: log }) : null,
      h(
        "pre",
        { className: "demo-output", id: "ex1-log", "aria-live": "polite" },
        lines.length
          ? lines.join("\n")
          : "Mount it, then remove it, and watch the cleanup line."
      ),
      h(
        "p",
        { className: "demo-note" },
        "The effect returns ",
        h("code", null, "controller.abort()"),
        ", so leaving the screen runs the cleanup. If the callback were ",
        h("code", null, "async"),
        ", React would receive a Promise and the cleanup would never run."
      )
    );
  }

  /* ---------------------------------------------------------------- */
  /* Exercise 2 — fetch post #1 on mount                               */
  /* ---------------------------------------------------------------- */
  function PostDemo() {
    var state = React.useState(null);
    var post = state[0];
    var setPost = state[1];

    var loadingState = React.useState(true);
    var loading = loadingState[0];
    var setLoading = loadingState[1];

    var errorState = React.useState(null);
    var error = errorState[0];
    var setError = errorState[1];

    var nonceState = React.useState(0);
    var nonce = nonceState[0];
    var setNonce = nonceState[1];

    React.useEffect(
      function () {
        var controller = new AbortController();
        var alive = true;

        setLoading(true);
        setError(null);

        fetch("https://jsonplaceholder.typicode.com/posts/1", {
          signal: controller.signal
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
          })
          .then(function (data) {
            if (!alive) return;
            setPost(data);
            setLoading(false);
          })
          .catch(function (err) {
            if (!alive || err.name === "AbortError") return;
            setError(err.message);
            setLoading(false);
          });

        return function () {
          alive = false;
          controller.abort();
        };
      },
      [nonce]
    );

    if (loading) return statusLine("Fetching post #1\u2026");

    if (error) {
      return h(
        "div",
        { className: "demo-error", role: "alert" },
        h("strong", null, "Request failed"),
        h("p", null, error),
        h(
          "button",
          {
            type: "button",
            className: "btn btn-small",
            onClick: function () {
              setNonce(function (n) {
                return n + 1;
              });
            }
          },
          "Try again"
        )
      );
    }

    return h(
      "div",
      { className: "demo-result" },
      h("p", { className: "demo-kicker" }, "Post #" + post.id + " \u00b7 user " + post.userId),
      h("p", { className: "demo-title" }, post.title),
      h("p", { className: "demo-body" }, post.body),
      h(
        "button",
        {
          type: "button",
          className: "btn-text",
          onClick: function () {
            setNonce(function (n) {
              return n + 1;
            });
          }
        },
        "Fetch again"
      )
    );
  }

  /* ---------------------------------------------------------------- */
  /* Exercise 3 — res.json() vs JSON.parse(text)                       */
  /* ---------------------------------------------------------------- */
  function ParseDemo() {
    var outState = React.useState("Pick a method to compare them.");
    var out = outState[0];
    var setOut = outState[1];

    var loadingState = React.useState(false);
    var loading = loadingState[0];
    var setLoading = loadingState[1];

    var errorState = React.useState(null);
    var error = errorState[0];
    var setError = errorState[1];

    var requestState = React.useRef(0);

    function run(kind) {
      var id = ++requestState.current;
      setLoading(true);
      setError(null);
      setOut("");

      fetch("https://jsonplaceholder.typicode.com/users/1")
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);

          if (kind === "json") {
            var pending = res.json();
            return pending.then(function (user) {
              if (id !== requestState.current) return;
              setOut(
                [
                  "const pending = res.json();",
                  "pending instanceof Promise \u2192 " + (pending instanceof Promise),
                  "await pending \u2192 " + user.name,
                  "",
                  "res.json() reads the body and parses it in one async step."
                ].join("\n")
              );
            });
          }

          return res.text().then(function (text) {
            var value = JSON.parse(text);
            if (id !== requestState.current) return;
            setOut(
              [
                "const text = await res.text();",
                "typeof text \u2192 " + typeof text + " (" + text.length + " characters)",
                "JSON.parse(text) \u2192 " + value.name,
                "",
                "JSON.parse() is synchronous: it parses a string already in memory."
              ].join("\n")
            );
          });
        })
        .catch(function (err) {
          if (id !== requestState.current) return;
          setError("Request failed: " + err.message);
        })
        .then(function () {
          if (id === requestState.current) setLoading(false);
        });
    }

    return h(
      "div",
      { className: "demo-result" },
      h(
        "div",
        { className: "demo-row" },
        h(
          "button",
          {
            type: "button",
            className: "btn btn-small",
            onClick: function () {
              run("json");
            }
          },
          "res.json()"
        ),
        h(
          "button",
          {
            type: "button",
            className: "btn btn-small",
            onClick: function () {
              run("text");
            }
          },
          "JSON.parse(text)"
        )
      ),
      loading ? statusLine("Reading the response\u2026") : null,
      error ? h("p", { className: "demo-error", role: "alert" }, error) : null,
      h("pre", { className: "demo-output", "aria-live": "polite" }, out),
      h(
        "p",
        { className: "demo-note" },
        "Both routes reach the same user object. The difference is where the parsing happens: ",
        h("code", null, "res.json()"),
        " parses the body stream asynchronously, while ",
        h("code", null, "JSON.parse()"),
        " works synchronously on a string you already hold."
      )
    );
  }

  /* ---------------------------------------------------------------- */
  /* Exercise 4 — inspect status + content-type before parsing         */
  /* ---------------------------------------------------------------- */
  var ENDPOINTS = [
    { value: "https://jsonplaceholder.typicode.com/posts/1", label: "200 JSON — /posts/1" },
    { value: "https://jsonplaceholder.typicode.com/posts/999999", label: "404 JSON — /posts/999999" },
    { value: "https://jsonplaceholder.typicode.com/", label: "200 HTML — homepage" }
  ];

  function ResponseDemo() {
    var urlState = React.useState(ENDPOINTS[0].value);
    var url = urlState[0];
    var setUrl = urlState[1];

    var buildState = React.useState(0);
    var build = buildState[0];
    var setBuild = buildState[1];

    var infoState = React.useState(null);
    var info = infoState[0];
    var setInfo = infoState[1];

    var loadingState = React.useState(true);
    var loading = loadingState[0];
    var setLoading = loadingState[1];

    var errorState = React.useState(null);
    var error = errorState[0];
    var setError = errorState[1];

    React.useEffect(
      function () {
        var controller = new AbortController();
        var alive = true;

        setLoading(true);
        setError(null);
        setInfo(null);

        fetch(url, { signal: controller.signal })
          .then(function (res) {
            var clone = res.clone();
            var row = {
              status: res.status,
              ok: res.ok,
              type: res.headers.get("content-type") || "(missing)"
            };

            return clone
              .json()
              .then(function (data) {
                row.parsed = JSON.stringify(data).slice(0, 90);
              })
              .catch(function (err) {
                row.parseError = err.name + ": " + err.message;
              })
              .then(function () {
                if (!alive) return;
                setInfo(row);
                setLoading(false);
              });
          })
          .catch(function (err) {
            if (!alive || err.name === "AbortError") return;
            setError(err.name === "TypeError" ? "Network error: " + err.message : err.message);
            setLoading(false);
          });

        return function () {
          alive = false;
          controller.abort();
        };
      },
      [url, build]
    );

    return h(
      "div",
      { className: "demo-result" },
      h(
        "div",
        { className: "demo-row" },
        h(
          "label",
          { className: "demo-label", htmlFor: "resp-endpoint" },
          "Endpoint"
        ),
        h(
          "select",
          {
            id: "resp-endpoint",
            className: "field-input",
            value: url,
            onChange: function (event) {
              setUrl(event.target.value);
            }
          },
          ENDPOINTS.map(function (endpoint) {
            return h("option", { key: endpoint.value, value: endpoint.value }, endpoint.label);
          })
        ),
        h(
          "button",
          {
            type: "button",
            className: "btn btn-small",
            onClick: function () {
              setBuild(function (n) {
                return n + 1;
              });
            }
          },
          "Send"
        )
      ),
      loading ? statusLine("Waiting for the response\u2026") : null,
      error
        ? h("p", { className: "demo-error", role: "alert" }, error)
        : null,
      info
        ? h(
            "dl",
            { className: "resp-table" },
            h("div", null, h("dt", null, "res.status"), h("dd", null, info.status)),
            h("div", null, h("dt", null, "res.ok"), h("dd", null, String(info.ok))),
            h(
              "div",
              null,
              h("dt", null, "content-type"),
              h("dd", null, h("code", null, info.type))
            ),
            h(
              "div",
              null,
              h("dt", null, "res.json()"),
              h(
                "dd",
                null,
                info.parseError
                  ? h("span", { className: "demo-fail" }, info.parseError)
                  : h("code", null, info.parsed + "\u2026")
              )
            )
          )
        : null,
      info && !info.ok
        ? h(
            "p",
            { className: "demo-note" },
            "The promise resolved \u2014 fetch does not reject on HTTP errors. That is why ",
            h("code", null, "res.ok"),
            " has to be checked by hand."
          )
        : null,
      info && info.ok
        ? h(
            "p",
            { className: "demo-note" },
            "Status " + info.status + " is in the 200s, so ",
            h("code", null, "res.ok"),
            " is true. Parsing still depends on the body: HTML is not JSON."
          )
        : null
    );
  }

  /* ---------------------------------------------------------------- */
  /* Mount                                                             */
  /* ---------------------------------------------------------------- */
  function mount(name, Component) {
    var node = document.querySelector('[data-demo="' + name + '"]');
    if (!node) return;
    ReactDOM.createRoot(node).render(h(Component));
  }

  function init() {
    mount("ex1-async", EffectDemo);
    mount("ex2-post", PostDemo);
    mount("ex3-parse", ParseDemo);
    mount("ex4-response", ResponseDemo);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
