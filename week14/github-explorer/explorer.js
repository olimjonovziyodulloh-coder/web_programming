/*
 * GitHub Repository Explorer — practice challenge (Week 14).
 * One React app, used both on the standalone page and embedded in the task page.
 * Fetching uses the three-state pattern with AbortController + res.ok.
 */
(function () {
  "use strict";

  var h = React.createElement;
  var CACHE_PREFIX = "oz-gx:v1:";
  var CACHE_TTL = 10 * 60 * 1000;

  /* ---------------------------------------------------------------- */
  /* Cache helpers                                                     */
  /* ---------------------------------------------------------------- */
  function cacheKey(username) {
    return CACHE_PREFIX + username.toLowerCase();
  }

  function readCache(username) {
    try {
      var raw = sessionStorage.getItem(cacheKey(username));
      if (!raw) return null;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved.time !== "number" || Date.now() - saved.time > CACHE_TTL) {
        sessionStorage.removeItem(cacheKey(username));
        return null;
      }
      return saved;
    } catch (e) {
      return null;
    }
  }

  function writeCache(username, data) {
    try {
      sessionStorage.setItem(
        cacheKey(username),
        JSON.stringify({ time: Date.now(), profile: data.profile, repos: data.repos })
      );
    } catch (e) {
      /* private mode or quota: caching is optional */
    }
  }

  function clearCache(username) {
    try {
      sessionStorage.removeItem(cacheKey(username));
    } catch (e) {
      /* ignore */
    }
  }

  /* ---------------------------------------------------------------- */
  /* Formatting + errors                                               */
  /* ---------------------------------------------------------------- */
  function formatDate(value) {
    if (!value) return "\u2014";
    var date = new Date(value);
    if (isNaN(date.getTime())) return "\u2014";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function formatNumber(value) {
    return typeof value === "number" ? value.toLocaleString("en-US") : "\u2014";
  }

  function errorMessage(error) {
    if (!error) return "";
    if (error.code === "EMPTY") return "Type a GitHub username first.";
    if (error.status === 404) {
      return 'No GitHub user called "@' + (error.username || "") + '". Check the spelling.';
    }
    if (error.status === 403 || error.status === 429) {
      var when = error.reset
        ? " Try again after " + new Date(error.reset).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + "."
        : " Wait a few minutes and try again.";
      return "GitHub's rate limit is exhausted (60 requests per hour without a token)." + when;
    }
    if (error.name === "TypeError") {
      return "Network or CORS error. Check your connection and try again.";
    }
    return "GitHub answered with an error (" + error.message + ").";
  }

  function dotClass(language) {
    return "gx-dot gx-dot--" + String(language || "Other").replace(/[^A-Za-z0-9_-]/g, "");
  }

  /* ---------------------------------------------------------------- */
  /* Fetch both the profile and the 10 most recently updated repos      */
  /* ---------------------------------------------------------------- */
  function loadUser(username, signal) {
    var userUrl = "https://api.github.com/users/" + encodeURIComponent(username);
    var options = {
      signal: signal,
      headers: { Accept: "application/vnd.github+json" }
    };

    return Promise.all([
      fetch(userUrl, options),
      fetch(userUrl + "/repos?per_page=10&sort=updated", options)
    ])
      .then(function (responses) {
        var failed = null;
        responses.forEach(function (res) {
          if (!res.ok && !failed) failed = res;
        });
        if (failed) {
          var error = new Error("HTTP " + failed.status + " " + (failed.statusText || ""));
          error.status = failed.status;
          var reset = failed.headers.get("x-ratelimit-reset");
          error.reset = reset ? Number(reset) * 1000 : null;
          throw error;
        }
        return Promise.all(
          responses.map(function (res) {
            return res.json();
          })
        );
      })
      .then(function (pair) {
        return {
          profile: pair[0],
          repos: Array.isArray(pair[1]) ? pair[1] : []
        };
      });
  }

  /* ---------------------------------------------------------------- */
  /* App                                                               */
  /* ---------------------------------------------------------------- */
  function App(props) {
    var initial = (props.defaultUsername || "").trim();
    var uid = React.useId ? React.useId() : String(Math.random()).slice(2);
    var inputId = "gx-user-" + uid.replace(/[^A-Za-z0-9_-]/g, "");
    var selectId = "gx-lang-" + uid.replace(/[^A-Za-z0-9_-]/g, "");

    var inputState = React.useState(initial);
    var input = inputState[0];
    var setInput = inputState[1];

    var queryState = React.useState(props.auto && initial ? initial : "");
    var query = queryState[0];
    var setQuery = queryState[1];

    var reloadState = React.useState(0);
    var reload = reloadState[0];
    var setReload = reloadState[1];

    var resultState = React.useState(null);
    var result = resultState[0];
    var setResult = resultState[1];

    var loadingState = React.useState(false);
    var loading = loadingState[0];
    var setLoading = loadingState[1];

    var errorState = React.useState(null);
    var error = errorState[0];
    var setError = errorState[1];

    var languageState = React.useState("All");
    var language = languageState[0];
    var setLanguage = languageState[1];

    React.useEffect(
      function () {
        if (!query) return;

        var cached = readCache(query);
        if (cached) {
          setResult({ profile: cached.profile, repos: cached.repos });
          setLoading(false);
          setError(null);
          return;
        }

        var controller = new AbortController();
        var alive = true;

        setLoading(true);
        setError(null);
        setResult(null);

        loadUser(query, controller.signal)
          .then(function (data) {
            if (!alive) return;
            writeCache(query, data);
            setResult(data);
            setLoading(false);
          })
          .catch(function (err) {
            if (!alive || err.name === "AbortError") return;
            err.username = query;
            setError(err);
            setLoading(false);
          });

        return function () {
          alive = false;
          controller.abort();
        };
      },
      [query, reload]
    );

    function explore(value) {
      var next = String(value || "").trim();
      if (!next) {
        setError({ code: "EMPTY" });
        setResult(null);
        setLoading(false);
        setQuery("");
        return;
      }
      clearCache(next);
      setInput(next);
      setLanguage("All");
      if (next.toLowerCase() === query.toLowerCase()) {
        setReload(function (n) {
          return n + 1;
        });
      } else {
        setQuery(next);
      }
    }

    function onSubmit(event) {
      event.preventDefault();
      explore(input);
    }

    function refresh() {
      if (!query) return;
      clearCache(query);
      setReload(function (n) {
        return n + 1;
      });
    }

    var repos = result ? result.repos : [];
    var profile = result ? result.profile : null;

    var languages = ["All", "JavaScript", "CSS", "Python"];
    repos.forEach(function (repo) {
      if (repo.language && languages.indexOf(repo.language) === -1) {
        languages.push(repo.language);
      }
    });

    var shown =
      language === "All"
        ? repos
        : repos.filter(function (repo) {
            return repo.language === language;
          });

    return h(
      "div",
      { className: "gx-app" },
      h(
        "form",
        { className: "gx-form", role: "search", onSubmit: onSubmit },
        h("label", { className: "gx-label", htmlFor: inputId }, "GitHub username"),
        h(
          "div",
          { className: "gx-input-row" },
          h("input", {
            id: inputId,
            className: "gx-input",
            type: "text",
            value: input,
            placeholder: "e.g. olimjonovziyodulloh-coder",
            autoComplete: "off",
            autoCapitalize: "none",
            spellCheck: "false",
            "aria-describedby": inputId + "-hint",
            onChange: function (event) {
              setInput(event.target.value);
            }
          }),
          h("button", { className: "gx-btn gx-btn-primary", type: "submit" }, "Explore")
        ),
        h(
          "p",
          { className: "gx-hint", id: inputId + "-hint" },
          h("span", null, "Try:"),
          ["olimjonovziyodulloh-coder", "vercel", "facebook"].map(function (name) {
            return h(
              "button",
              {
                key: name,
                type: "button",
                className: "gx-example",
                onClick: function () {
                  explore(name);
                }
              },
              name
            );
          })
        )
      ),

      loading
        ? h(
            "div",
            { className: "gx-status", role: "status", "aria-live": "polite" },
            h("span", { className: "gx-spinner", "aria-hidden": "true" }),
            h("span", null, "Loading repositories for @" + query + "\u2026")
          )
        : null,

      error
        ? h(
            "div",
            { className: "gx-error", role: "alert" },
            h("strong", null, "Could not load this user"),
            h("p", null, errorMessage(error))
          )
        : null,

      result && profile
        ? h(
            "section",
            { className: "gx-profile", "aria-label": "GitHub profile" },
            h("img", {
              className: "gx-avatar",
              src: profile.avatar_url,
              alt: "",
              width: "56",
              height: "56",
              loading: "lazy"
            }),
            h(
              "div",
              { className: "gx-profile-body" },
              h("p", { className: "gx-name" }, profile.name || profile.login),
              h(
                "p",
                { className: "gx-login" },
                "@" + profile.login + " \u00b7 " + formatNumber(profile.followers) + " followers \u00b7 " + formatNumber(profile.public_repos) + " public repos"
              ),
              h("p", { className: "gx-bio" }, profile.bio || "This GitHub profile has no bio.")
            ),
            h(
              "a",
              {
                className: "gx-profile-link",
                href: profile.html_url,
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": "Open profile " + profile.login + " on GitHub (opens in a new tab)"
              },
              "Open profile \u2197"
            )
          )
        : null,

      result
        ? h("h2", { className: "gx-results-heading" }, "Repositories")
        : null,

      result
        ? h(
            "div",
            { className: "gx-toolbar" },
            h(
              "div",
              { className: "gx-select-wrap" },
              h("label", { className: "gx-select-label", htmlFor: selectId }, "Language"),
              h(
                "select",
                {
                  id: selectId,
                  className: "gx-select",
                  value: language,
                  onChange: function (event) {
                    setLanguage(event.target.value);
                  }
                },
                languages.map(function (item) {
                  return h("option", { key: item, value: item }, item === "All" ? "All languages" : item);
                })
              )
            ),
            h(
              "p",
              { className: "gx-count", "aria-live": "polite" },
              "Showing " + shown.length + " of " + repos.length + " repositories"
            ),
            h(
              "button",
              { type: "button", className: "gx-btn gx-btn-small", onClick: refresh },
              "Refresh"
            )
          )
        : null,

      result && shown.length
        ? h(
            "div",
            { className: "gx-grid" },
            shown.map(function (repo) {
              return h(
                "article",
                { className: "gx-card", key: repo.id },
                h(
                  "div",
                  { className: "gx-card-head" },
                  h(
                    "h3",
                    { className: "gx-card-title" },
                    h(
                      "a",
                      {
                        href: repo.html_url,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        "aria-label": "Open " + repo.name + " on GitHub (opens in a new tab)"
                      },
                      repo.name
                    )
                  ),
                  repo.language
                    ? h(
                        "span",
                        { className: "gx-lang" },
                        h("span", { className: dotClass(repo.language), "aria-hidden": "true" }),
                        repo.language
                      )
                    : null
                ),
                h(
                  "p",
                  { className: "gx-desc" },
                  repo.description || "No description on GitHub yet."
                ),
                h(
                  "p",
                  { className: "gx-meta" },
                  h(
                    "span",
                    null,
                    h("span", { "aria-hidden": "true" }, "\u2605"),
                    " ",
                    h("span", { className: "gx-sr" }, "Stars: "),
                    formatNumber(repo.stargazers_count)
                  ),
                  h(
                    "span",
                    null,
                    h("span", { "aria-hidden": "true" }, "\u2442"),
                    " ",
                    h("span", { className: "gx-sr" }, "Forks: "),
                    formatNumber(repo.forks_count)
                  ),
                  h("span", null, "Updated " + formatDate(repo.updated_at))
                )
              );
            })
          )
        : null,

      result && repos.length > 0 && shown.length === 0
        ? h(
            "p",
            { className: "gx-empty" },
            "No repositories use " + language + " right now. Choose another language."
          )
        : null,

      result && repos.length === 0
        ? h("p", { className: "gx-empty" }, "This GitHub account has no public repositories yet.")
        : null,

      !query && !loading && !error && !result
        ? h("p", { className: "gx-empty" }, "Type a username and press Explore to load repositories.")
        : null,

      result
        ? h(
            "p",
            { className: "gx-foot-note" },
            "Fetched with ",
            h("code", { className: "gx-code" }, "fetch()"),
            " + ",
            h("code", { className: "gx-code" }, "AbortController"),
            " from ",
            h("code", { className: "gx-code" }, "api.github.com"),
            ". Unauthenticated requests are limited to 60 per hour, so results are cached for 10 minutes in this tab."
          )
        : null
    );
  }

  /* ---------------------------------------------------------------- */
  /* Mounting                                                          */
  /* ---------------------------------------------------------------- */
  function mount(element, options) {
    if (!element || element.getAttribute("data-gx-mounted") === "1") return;
    element.setAttribute("data-gx-mounted", "1");

    var opts = options || {};
    var defaultUsername =
      opts.defaultUsername !== undefined
        ? opts.defaultUsername
        : element.getAttribute("data-default") || "";
    var auto = opts.auto !== undefined ? opts.auto : element.hasAttribute("data-auto");

    ReactDOM.createRoot(element).render(
      h(App, { defaultUsername: defaultUsername, auto: auto })
    );
  }

  function autoMount() {
    var nodes = document.querySelectorAll("[data-gx-root]");
    Array.prototype.forEach.call(nodes, function (element) {
      mount(element);
    });
  }

  window.GitHubExplorer = { App: App, mount: mount };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMount);
  } else {
    autoMount();
  }
})();
