/* Small shared pieces: spinner, error panel, stats, language badge and repo card. */
(function () {
  "use strict";

  var h = React.createElement;
  var Link = window.ReactRouterDOM.Link;
  var D = window.W14;

  function formatDate(value) {
    if (!value) return "\u2014";
    var date = new Date(value);
    if (isNaN(date.getTime())) return "\u2014";
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function formatCount(value) {
    if (typeof value !== "number") return "\u2014";
    return value.toLocaleString("en-US");
  }

  function languageClass(language) {
    return (
      "lang-" +
      String(language || "other")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
    );
  }

  function errorText(error, context) {
    if (!error) return "";
    if (error.status === 404) {
      if (context === "repo") {
        return "This repository was not found. It may have been renamed or made private.";
      }
      return "GitHub has no account with that username (404).";
    }
    if (error.status === 409) {
      return "This repository has no commits yet (409).";
    }
    if (error.status === 403 || error.status === 429) {
      return (
        "GitHub's rate limit is exhausted (60 requests per hour without a token). " +
        "Wait a few minutes, then try again."
      );
    }
    return "GitHub answered with an error (" + error.message + ").";
  }

  function Spinner(props) {
    var label = props.label || "Loading from GitHub\u2026";
    return h(
      "div",
      { className: "fetch-state", role: "status", "aria-live": "polite" },
      h("span", { className: "spinner", "aria-hidden": "true" }),
      h("span", { className: "fetch-state-text" }, label)
    );
  }

  function ErrorBox(props) {
    return h(
      "div",
      { className: "error-box", role: "alert" },
      h("strong", null, "Could not load this data."),
      h("p", null, errorText(props.error, props.context)),
      props.onRetry
        ? h(
            "button",
            { type: "button", className: "btn btn-small", onClick: props.onRetry },
            "Try again"
          )
        : null
    );
  }

  function Stat(props) {
    return h(
      "div",
      { className: "stat" },
      h("p", { className: "stat-value" }, props.value),
      h("p", { className: "stat-label" }, props.label),
      h("p", { className: "stat-note" }, props.note)
    );
  }

  function LanguageBadge(props) {
    if (!props.language) return null;
    return h(
      "span",
      { className: "lang-badge" },
      h("span", {
        className: "lang-dot " + languageClass(props.language),
        "aria-hidden": "true"
      }),
      props.language
    );
  }

  function StatItem(props) {
    return h(
      "span",
      { className: "repo-stat" },
      h("span", { "aria-hidden": "true" }, props.icon),
      " ",
      h("span", { className: "visually-hidden" }, props.label + ": "),
      props.value
    );
  }

  function RepoCard(props) {
    var repo = props.repo;
    var detail = "/projects/" + repo.name;

    return h(
      "article",
      { className: "card repo-card" },
      h(
        "div",
        { className: "repo-head" },
        h("h3", null, h(Link, { to: detail }, repo.name)),
        h(LanguageBadge, { language: repo.language })
      ),
      h(
        "p",
        { className: "card-text" },
        repo.description || "No description on GitHub yet."
      ),
      repo.topics && repo.topics.length
        ? h(
            "ul",
            { className: "tech-list", "aria-label": "Topics" },
            repo.topics.slice(0, 5).map(function (topic) {
              return h("li", { key: topic }, topic);
            })
          )
        : null,
      h(
        "div",
        { className: "repo-stats" },
        h(StatItem, {
          icon: "\u2605",
          label: "Stars",
          value: formatCount(repo.stargazers_count)
        }),
        h(StatItem, {
          icon: "\u2442",
          label: "Forks",
          value: formatCount(repo.forks_count)
        }),
        h("span", { className: "repo-stat" }, "Updated ", formatDate(repo.updated_at))
      ),
      h(
        "div",
        { className: "repo-actions" },
        h(Link, { className: "card-link", to: detail }, "Details \u2192"),
        h(
          "a",
          {
            className: "card-link",
            href: repo.html_url,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "Open " + repo.name + " on GitHub"
          },
          "GitHub \u2197"
        ),
        repo.homepage
          ? h(
              "a",
              {
                className: "card-link",
                href: repo.homepage,
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": "Open the live demo of " + repo.name
              },
              "Live demo \u2197"
            )
          : null
      )
    );
  }

  window.W14UI = {
    formatDate: formatDate,
    formatCount: formatCount,
    languageClass: languageClass,
    errorText: errorText,
    Spinner: Spinner,
    ErrorBox: ErrorBox,
    Stat: Stat,
    LanguageBadge: LanguageBadge,
    RepoCard: RepoCard,
    username: D.username
  };
})();
