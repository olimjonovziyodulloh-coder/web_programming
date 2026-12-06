/* Route pages. All GitHub data goes through the useFetch hook. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var Link = RR.Link;
  var useParams = RR.useParams;
  var useFetch = window.useFetch;
  var UI = window.W14UI;
  var D = window.W14;

  var Pages = {};

  Pages.Home = function Home() {
    var user = useFetch(D.api.user);
    var repos = useFetch(D.api.repos(6));
    var profile = user.data || {};
    var featured = repos.data || [];

    return h(
      "div",
      { className: "page" },
      h(
        "section",
        { className: "hero" },
        h("p", { className: "kicker" }, "GitHub-powered portfolio"),
        h("h1", null, "My projects page is not hardcoded."),
        h("p", { className: "hero-text" }, D.profile.bio),
        h(
          "p",
          { className: "status-line" },
          h("span", { className: "live-dot", "aria-hidden": "true" }),
          "Live from api.github.com \u00b7 @",
          D.username
        ),
        h(
          "div",
          { className: "btn-row" },
          h(Link, { className: "btn btn-primary", to: "/projects" }, "Browse repositories"),
          h(Link, { className: "btn", to: "/about" }, "About me"),
          h(
            "a",
            {
              className: "btn",
              href: D.profile.github,
              target: "_blank",
              rel: "noopener noreferrer"
            },
            "GitHub profile \u2197"
          )
        )
      ),
      h(
        "section",
        { className: "stat-grid", "aria-label": "GitHub account at a glance" },
        h(UI.Stat, {
          value: user.data ? UI.formatCount(profile.public_repos) : "\u2014",
          label: "Public repos",
          note: user.loading ? "loading\u2026" : "read from GitHub"
        }),
        h(UI.Stat, {
          value: user.data ? UI.formatCount(profile.followers) : "\u2014",
          label: "Followers",
          note: user.loading ? "loading\u2026" : "GitHub users"
        }),
        h(UI.Stat, {
          value: user.data ? UI.formatCount(profile.following) : "\u2014",
          label: "Following",
          note: user.loading ? "loading\u2026" : "accounts"
        })
      ),
      h(
        "section",
        { className: "block" },
        h(
          "div",
          { className: "block-head" },
          h("h2", null, "Recently updated"),
          h(Link, { className: "block-link", to: "/projects" }, "All repositories \u2192")
        ),
        repos.loading ? h(UI.Spinner, { label: "Loading repositories\u2026" }) : null,
        repos.error
          ? h(UI.ErrorBox, { error: repos.error, context: "repos", onRetry: repos.reload })
          : null,
        !repos.loading && !repos.error
          ? h(
              "div",
              { className: "card-grid" },
              featured.slice(0, 3).map(function (repo) {
                return h(UI.RepoCard, { key: repo.id, repo: repo });
              })
            )
          : null,
        !repos.loading && !repos.error && featured.length === 0
          ? h("p", { className: "empty-box" }, "No public repositories yet.")
          : null
      )
    );
  };

  Pages.About = function About() {
    var user = useFetch(D.api.user);
    var profile = user.data || {};
    var skills = D.profile.skills;

    return h(
      "div",
      { className: "page" },
      h("p", { className: "kicker" }, "About \u00b7 live GitHub profile"),
      h("h1", null, "A short version of me."),
      h(
        "div",
        { className: "about-grid" },
        h("img", {
          className: "about-photo",
          src: profile.avatar_url || D.profile.photo,
          alt: "Portrait of " + D.profile.name,
          width: "200",
          height: "200",
          loading: "eager"
        }),
        h(
          "div",
          { className: "about-copy" },
          h("p", null, profile.bio || D.profile.bio),
          h(
            "p",
            { className: "muted" },
            D.profile.role + " \u00b7 ID " + D.profile.id
          ),
          h(
            "div",
            { className: "tag-row" },
            profile.login ? h("span", { className: "tag" }, "@" + profile.login) : null,
            profile.location ? h("span", { className: "tag tag-blue" }, profile.location) : null,
            profile.company ? h("span", { className: "tag" }, profile.company) : null
          ),
          h(
            "div",
            { className: "btn-row" },
            h(
              "a",
              {
                className: "btn btn-primary",
                href: profile.html_url || D.profile.github,
                target: "_blank",
                rel: "noopener noreferrer"
              },
              "Open GitHub profile \u2197"
            ),
            h(Link, { className: "btn", to: "/projects" }, "See the repositories")
          )
        )
      ),
      user.loading ? h(UI.Spinner, { label: "Loading the GitHub profile\u2026" }) : null,
      user.error
        ? h(UI.ErrorBox, { error: user.error, context: "profile", onRetry: user.reload })
        : null,
      user.data
        ? h(
            "section",
            { className: "stat-grid", "aria-label": "GitHub profile numbers" },
            h(UI.Stat, {
              value: UI.formatCount(profile.followers),
              label: "Followers",
              note: "GitHub"
            }),
            h(UI.Stat, {
              value: UI.formatCount(profile.following),
              label: "Following",
              note: "accounts"
            }),
            h(UI.Stat, {
              value: UI.formatCount(profile.public_repos),
              label: "Public repos",
              note: "updated live"
            }),
            h(UI.Stat, {
              value: UI.formatDate(profile.created_at),
              label: "Joined GitHub",
              note: profile.login ? "@" + profile.login : ""
            })
          )
        : null,
      h(
        "section",
        { className: "block" },
        h("div", { className: "block-head" }, h("h2", null, "What I work with")),
        h(
          "ul",
          { className: "skill-list" },
          skills.map(function (skill) {
            return h(
              "li",
              { key: skill.name },
              h("strong", null, skill.name),
              h("span", null, skill.level)
            );
          })
        )
      ),
      h(
        "p",
        { className: "note" },
        "Avatar, bio, followers, following and the repository count come from ",
        h("code", null, "api.github.com/users/" + D.username),
        ". If GitHub is unreachable, the page falls back to the static profile above."
      )
    );
  };

  Pages.Projects = function Projects() {
    var repos = useFetch(D.api.repos(10));
    var languageState = React.useState("All");
    var language = languageState[0];
    var setLanguage = languageState[1];
    var list = repos.data || [];

    var languages = ["All"];
    list.forEach(function (repo) {
      if (repo.language && languages.indexOf(repo.language) === -1) {
        languages.push(repo.language);
      }
    });
    languages.sort(function (a, b) {
      if (a === "All") return -1;
      if (b === "All") return 1;
      return a.localeCompare(b);
    });

    React.useEffect(
      function () {
        if (language !== "All" && languages.indexOf(language) === -1) {
          setLanguage("All");
        }
      },
      [repos.data, language]
    );

    var shown =
      language === "All"
        ? list
        : list.filter(function (repo) {
            return repo.language === language;
          });

    return h(
      "div",
      { className: "page" },
      h("p", { className: "kicker" }, "Projects \u00b7 GitHub REST API"),
      h("h1", null, "Repositories, straight from GitHub."),
      h(
        "p",
        { className: "hero-text" },
        "Each card is one public repository, sorted by the last update. Filter by language with ",
        h("code", null, "useState"),
        " and ",
        h("code", null, ".filter()"),
        "; open a card for its stats and last three commits."
      ),
      repos.loading ? h(UI.Spinner, { label: "Loading repositories\u2026" }) : null,
      repos.error
        ? h(UI.ErrorBox, { error: repos.error, context: "repos", onRetry: repos.reload })
        : null,
      !repos.loading && !repos.error
        ? h(
            "div",
            { className: "filter-wrap" },
            h(
              "div",
              { className: "filter-row", role: "group", "aria-label": "Filter by language" },
              languages.map(function (item) {
                return h(
                  "button",
                  {
                    key: item,
                    type: "button",
                    className: "chip",
                    "aria-pressed": language === item,
                    onClick: function () {
                      setLanguage(item);
                    }
                  },
                  item
                );
              })
            ),
            h(
              "p",
              { className: "filter-count", "aria-live": "polite" },
              "Showing " + shown.length + " of " + list.length + " repositories"
            )
          )
        : null,
      !repos.loading && !repos.error && shown.length
        ? h(
            "div",
            { className: "card-grid" },
            shown.map(function (repo) {
              return h(UI.RepoCard, { key: repo.id, repo: repo });
            })
          )
        : null,
      !repos.loading && !repos.error && list.length > 0 && shown.length === 0
        ? h(
            "p",
            { className: "empty-box" },
            "No repositories use " + language + " right now. Choose another language."
          )
        : null,
      !repos.loading && !repos.error && list.length === 0
        ? h("p", { className: "empty-box" }, "This GitHub account has no public repositories yet.")
        : null,
      !repos.loading && !repos.error
        ? h(
            "p",
            { className: "note" },
            "Fetched with ",
            h("code", null, "useFetch"),
            " and ",
            h("code", null, "per_page=10&sort=updated"),
            ". Cards show name, description, language, stars, forks and the updated date."
          )
        : null
    );
  };

  Pages.ProjectDetail = function ProjectDetail() {
    var params = useParams();
    var name = params.name || "";
    var repo = useFetch(D.api.repo(name));
    var commits = useFetch(D.api.commits(name));

    if (repo.loading) {
      return h(
        "div",
        { className: "page" },
        h(UI.Spinner, { label: "Loading " + name + "\u2026" })
      );
    }

    if (repo.error) {
      return h(
        "div",
        { className: "page" },
        h("p", { className: "kicker" }, "Repository"),
        h("h1", null, "That repository is not available."),
        h(UI.ErrorBox, { error: repo.error, context: "repo", onRetry: repo.reload }),
        h(Link, { className: "btn", to: "/projects" }, "\u2190 Back to projects")
      );
    }

    var data = repo.data || {};
    var commitList = commits.data || [];

    return h(
      "div",
      { className: "page" },
      h(Link, { className: "btn detail-back", to: "/projects" }, "\u2190 All repositories"),
      h("p", { className: "kicker" }, "Repository \u00b7 " + D.username),
      h("h1", null, data.name || name),
      h(
        "p",
        { className: "detail-text" },
        data.description || "This repository has no description on GitHub yet."
      ),
      h(
        "div",
        { className: "tag-row" },
        h(UI.LanguageBadge, { language: data.language }),
        data.license && data.license.name
          ? h("span", { className: "tag tag-blue" }, data.license.name)
          : null,
        data.archived ? h("span", { className: "tag" }, "Archived") : null,
        data.fork ? h("span", { className: "tag" }, "Fork") : null,
        h("span", { className: "tag tag-blue" }, "Updated " + UI.formatDate(data.updated_at))
      ),
      h(
        "section",
        { className: "stat-grid", "aria-label": "Repository statistics" },
        h(UI.Stat, {
          value: UI.formatCount(data.stargazers_count),
          label: "Stars",
          note: "stargazers"
        }),
        h(UI.Stat, {
          value: UI.formatCount(data.forks_count),
          label: "Forks",
          note: "copies"
        }),
        h(UI.Stat, {
          value: UI.formatCount(data.open_issues_count),
          label: "Open issues",
          note: "issues + pull requests"
        }),
        h(UI.Stat, {
          value: UI.formatCount(data.watchers_count),
          label: "Watchers",
          note: "watching"
        })
      ),
      data.topics && data.topics.length
        ? h(
            "ul",
            { className: "tech-list", "aria-label": "Repository topics" },
            data.topics.map(function (topic) {
              return h("li", { key: topic }, topic);
            })
          )
        : null,
      h(
        "div",
        { className: "btn-row" },
        h(
          "a",
          {
            className: "btn btn-primary",
            href: data.html_url,
            target: "_blank",
            rel: "noopener noreferrer"
          },
          "Open on GitHub \u2197"
        ),
        data.homepage
          ? h(
              "a",
              {
                className: "btn",
                href: data.homepage,
                target: "_blank",
                rel: "noopener noreferrer"
              },
              "Live demo \u2197"
            )
          : null
      ),
      h(
        "section",
        { className: "block" },
        h(
          "div",
          { className: "block-head" },
          h("h2", null, "Last three commits"),
          h(
            "a",
            {
              className: "block-link",
              href: data.html_url ? data.html_url + "/commits" : data.html_url,
              target: "_blank",
              rel: "noopener noreferrer"
            },
            "All commits \u2197"
          )
        ),
        commits.loading ? h(UI.Spinner, { label: "Loading commits\u2026" }) : null,
        commits.error
          ? h("p", { className: "inline-note" }, UI.errorText(commits.error, "commits"))
          : null,
        !commits.loading && !commits.error && commitList.length === 0
          ? h("p", { className: "empty-box" }, "No commits in this repository yet.")
          : null,
        !commits.loading && !commits.error && commitList.length
          ? h(
              "ul",
              { className: "commit-list" },
              commitList.map(function (commit) {
                var info = commit.commit || {};
                var author = commit.author || {};
                var message = String(info.message || "No message").split("\n")[0];
                return h(
                  "li",
                  { key: commit.sha },
                  h(
                    "div",
                    { className: "commit-main" },
                    h(
                      "a",
                      {
                        className: "commit-message",
                        href: commit.html_url,
                        target: "_blank",
                        rel: "noopener noreferrer"
                      },
                      message
                    ),
                    h(
                      "p",
                      { className: "commit-meta" },
                      h("code", null, String(commit.sha || "").slice(0, 7)),
                      " \u00b7 ",
                      author.login || (info.author && info.author.name) || "unknown",
                      " \u00b7 ",
                      UI.formatDate(info.author && info.author.date)
                    )
                  )
                );
              })
            )
          : null
      )
    );
  };

  Pages.NotFound = function NotFound() {
    return h(
      "div",
      { className: "page page-center" },
      h("p", { className: "kicker" }, "404"),
      h("h1", null, "This route does not exist."),
      h(
        "p",
        { className: "hero-text" },
        "The URL did not match Home, About, Projects or a repository detail page."
      ),
      h(
        "div",
        { className: "btn-row" },
        h(Link, { className: "btn btn-primary", to: "/" }, "Back home"),
        h(Link, { className: "btn", to: "/projects" }, "See the projects")
      )
    );
  };

  window.W14Pages = Pages;
})();
