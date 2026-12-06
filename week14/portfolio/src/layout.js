/* Shared layout: brand, navigation, page slot and footer. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var NavLink = RR.NavLink;
  var Link = RR.Link;
  var Outlet = RR.Outlet;
  var useLocation = RR.useLocation;
  var D = window.W14;

  var NAV = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/projects", label: "Projects" }
  ];

  function pageTitle(pathname) {
    if (pathname === "/") return "Home";
    if (pathname === "/about") return "About";
    if (pathname === "/projects") return "Projects";
    if (pathname.indexOf("/projects/") === 0) return "Repository";
    return "Not found";
  }

  function skipToMain(event) {
    event.preventDefault();
    var main = document.getElementById("main");
    if (main) main.focus();
  }

  function Layout() {
    var location = useLocation();

    React.useEffect(
      function () {
        window.scrollTo(0, 0);
        document.title =
          pageTitle(location.pathname) + " \u00b7 Olimjonov Ziyodulloh \u00b7 GitHub Portfolio";
      },
      [location.pathname]
    );

    return h(
      "div",
      { className: "shell" },
      h(
        "a",
        { className: "skip-link", href: "#main", onClick: skipToMain },
        "Skip to main content"
      ),
      h(
        "header",
        { className: "site-header" },
        h(
          "div",
          { className: "header-inner" },
          h(
            Link,
            { className: "brand", to: "/" },
            h("span", { className: "brand-mark", "aria-hidden": "true" }, "Z"),
            h(
              "span",
              { className: "brand-text" },
              h("strong", null, D.profile.name),
              h("span", null, "GitHub-powered portfolio \u00b7 Week 14")
            )
          ),
          h(
            "nav",
            { className: "site-nav", "aria-label": "Main" },
            NAV.map(function (item) {
              return h(
                NavLink,
                {
                  key: item.to,
                  to: item.to,
                  end: item.end,
                  className: function (state) {
                    return state.isActive ? "nav-link is-active" : "nav-link";
                  }
                },
                item.label
              );
            }),
            h(
              "a",
              {
                className: "nav-link",
                href: D.profile.github,
                target: "_blank",
                rel: "noopener noreferrer"
              },
              "GitHub \u2197"
            )
          )
        )
      ),
      h("main", { id: "main", className: "site-main", tabIndex: -1 }, h(Outlet)),
      h(
        "footer",
        { className: "site-footer" },
        h(
          "p",
          null,
          D.profile.name + " \u00b7 Student ID " + D.profile.id + " \u00b7 " + D.profile.course
        ),
        h(
          "p",
          { className: "footer-note" },
          "React 18 + React Router 6 + GitHub REST API \u2014 one useFetch hook, five routes, no page reloads."
        )
      )
    );
  }

  window.W14Layout = Layout;
})();
