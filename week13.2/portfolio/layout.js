/* Shared layout: navbar, page slot, footer. Rendered once for every route. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var NavLink = RR.NavLink;
  var Link = RR.Link;
  var Outlet = RR.Outlet;
  var useLocation = RR.useLocation;

  var NAV = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/projects", label: "Projects" },
    { to: "/contact", label: "Contact" }
  ];

  var TITLES = {
    "/": "Home",
    "/about": "About",
    "/projects": "Projects",
    "/contact": "Contact"
  };

  function Layout() {
    var location = useLocation();

    React.useEffect(function () {
      window.scrollTo(0, 0);
      var base = TITLES[location.pathname] || "Project";
      document.title = base + " \u00b7 Olimjonov Ziyodulloh \u00b7 Portfolio";
    }, [location.pathname]);

    return h(
      "div",
      { className: "shell" },
      h("a", { className: "skip-link", href: "#main" }, "Skip to main content"),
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
              h("strong", null, "Olimjonov Ziyodulloh"),
              h("span", null, "Portfolio \u00b7 React Router SPA")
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
            })
          )
        )
      ),
      h(
        "main",
        { id: "main", className: "site-main" },
        h(Outlet)
      ),
      h(
        "footer",
        { className: "site-footer" },
        h("p", null, "Olimjonov Ziyodulloh \u00b7 Student ID 202537557 \u00b7 Web Programming K0126_002"),
        h(
          "p",
          { className: "footer-note" },
          "Built with React 18 and React Router 6 \u2014 one layout, five routes, no page reloads."
        )
      )
    );
  }

  window.Layout = Layout;
})();
