/* Static profile details plus every GitHub endpoint the app uses. */
window.W14 = (function () {
  "use strict";

  var username = "olimjonovziyodulloh-coder";
  var base = "https://api.github.com";

  function repo(name) {
    return base + "/repos/" + username + "/" + encodeURIComponent(name);
  }

  return {
    username: username,
    profile: {
      name: "Olimjonov Ziyodulloh",
      id: "202537557",
      course: "Web Programming \u00b7 K0126_002",
      role: "Computer Engineering student at Gachon University",
      photo: "../../portfolio/assets/profile.jpg",
      github: "https://github.com/" + username,
      bio:
        "I build small, honest web apps and then keep fixing them. Most of what I know " +
        "comes from breaking a page, reading the console, and rebuilding it smaller. " +
        "This version of my portfolio is not hardcoded: every repository card, language " +
        "badge and commit below is read live from the GitHub REST API.",
      skills: [
        { name: "HTML & CSS", level: "Semantic layout, flexbox, grid, responsive design" },
        { name: "JavaScript", level: "DOM, events, fetch, JSON, modules" },
        { name: "React", level: "State, effects, forms, router, custom hooks" },
        { name: "Git & GitHub", level: "Branches, commits, pull requests, Pages deploys" }
      ]
    },
    api: {
      user: base + "/users/" + username,
      repos: function (perPage) {
        return base + "/users/" + username + "/repos?sort=updated&per_page=" + (perPage || 10);
      },
      repo: repo,
      commits: function (name) {
        return repo(name) + "/commits?per_page=3";
      }
    }
  };
})();
