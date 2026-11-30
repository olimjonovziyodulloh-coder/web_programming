(function () {
  "use strict";

  if (!window.React || !window.ReactDOM || !window.ReactRouterDOM) return;

  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  var RR = window.ReactRouterDOM;
  var Link = RR.Link;
  var NavLink = RR.NavLink;
  var Routes = RR.Routes;
  var Route = RR.Route;
  var MemoryRouter = RR.MemoryRouter;
  var Outlet = RR.Outlet;
  var Navigate = RR.Navigate;
  var useParams = RR.useParams;
  var useNavigate = RR.useNavigate;
  var useLocation = RR.useLocation;
  var useSearchParams = RR.useSearchParams;
  var useNavigationType = RR.useNavigationType;

  function mount(name, Component) {
    var node = document.querySelector('[data-demo="' + name + '"]');
    if (!node) return;
    ReactDOM.createRoot(node).render(h(Component));
  }

  /* ------------------------------------------------------------------ */
  /* Small shared pieces for the demos                                   */
  /* ------------------------------------------------------------------ */
  function PathBar() {
    var loc = useLocation();
    var type = useNavigationType();
    return h(
      "div",
      { className: "path-bar" },
      h("span", null, "URL"),
      h("b", null, loc.pathname + (loc.search || "")),
      h("span", null, "navigation: " + type)
    );
  }

  function MiniNav(props) {
    return h(
      "nav",
      { className: "demo-nav", "aria-label": props.label || "Demo navigation" },
      props.items.map(function (item) {
        return h(
          NavLink,
          {
            key: item.to,
            to: item.to,
            end: item.end,
            className: function (state) {
              return state.isActive ? "is-active" : "";
            }
          },
          item.label
        );
      })
    );
  }

  function DemoPage(props) {
    return h(
      "div",
      { className: "demo-page" },
      h("h4", null, props.title),
      h("p", null, props.text)
    );
  }

  /* ------------------------------------------------------------------ */
  /* E1 — Routes, Route and the catch-all                                */
  /* ------------------------------------------------------------------ */
  function SetupDemo() {
    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(MiniNav, {
          items: [
            { to: "/", label: "Home", end: true },
            { to: "/schedule", label: "Schedule" },
            { to: "/grades", label: "Grades" },
            { to: "/no-such-page", label: "Unknown link" }
          ]
        }),
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, {
            path: "/",
            element: h(DemoPage, { title: "Home", text: "path=\"/\" — the index route of this demo." })
          }),
          h(Route, {
            path: "/schedule",
            element: h(DemoPage, { title: "Schedule", text: "path=\"/schedule\" — matched exactly." })
          }),
          h(Route, {
            path: "/grades",
            element: h(DemoPage, { title: "Grades", text: "path=\"/grades\" — matched exactly." })
          }),
          h(Route, {
            path: "*",
            element: h(DemoPage, {
              title: "404 — nothing matched",
              text: "path=\"*\" is the lowest-ranked route, so it only renders when no other path fits."
            })
          })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* E2 — Link vs NavLink                                                */
  /* ------------------------------------------------------------------ */
  function LinkVsNavLinkDemo() {
    var items = [
      { to: "/", label: "Overview", end: true },
      { to: "/notes", label: "Notes" },
      { to: "/tasks", label: "Tasks" }
    ];

    function App() {
      var mounted = useRef(new Date().toLocaleTimeString());
      return h(
        "div",
        { className: "demo-inner" },
        h("p", { className: "demo-note" }, "Component mounted at " + mounted.current + " — it stays the same after every click."),
        h("p", { className: "demo-note" }, h("strong", null, "Link"), " navigates but never marks the current page:"),
        h(
          "nav",
          { className: "demo-nav", "aria-label": "Plain links" },
          items.map(function (i) {
            return h(Link, { key: i.to, to: i.to }, i.label);
          })
        ),
        h("p", { className: "demo-note" }, h("strong", null, "NavLink"), " navigates and adds the active style:"),
        h(MiniNav, { items: items, label: "NavLink navigation" }),
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, { path: "/", element: h(DemoPage, { title: "Overview", text: "Both rows can reach this page; only the NavLink row highlights it." }) }),
          h(Route, { path: "/notes", element: h(DemoPage, { title: "Notes", text: "NavLink gives its className callback isActive = true here." }) }),
          h(Route, { path: "/tasks", element: h(DemoPage, { title: "Tasks", text: "A plain <a href> would reload the document and reset the mount time above." }) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* E3 — useParams                                                      */
  /* ------------------------------------------------------------------ */
  var DEMO_ITEMS = [
    { id: "atlas", title: "Atlas", tech: "React", note: "A map of campus study rooms." },
    { id: "birch", title: "Birch", tech: "CSS", note: "A layout playground with twelve grids." },
    { id: "cedar", title: "Cedar", tech: "React + API", note: "A reading list that remembers your filters." }
  ];

  function UseParamsDemo() {
    function List() {
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Pick an item"),
        h(
          "div",
          { className: "mini-grid" },
          DEMO_ITEMS.map(function (item) {
            return h(
              "div",
              { className: "mini-card", key: item.id },
              h("strong", null, h(Link, { to: "/items/" + item.id }, item.title)),
              h("span", null, item.tech)
            );
          })
        ),
        h("p", { className: "demo-note" }, "Every card points to /items/:id — one component renders all three.")
      );
    }

    function Detail() {
      var params = useParams();
      var item = DEMO_ITEMS.filter(function (x) { return x.id === params.id; })[0];
      if (!item) {
        return h(DemoPage, { title: "No item with that id", text: "The param did not match the data array." });
      }
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, item.title),
        h("p", null, item.note),
        h("div", { className: "demo-code" }, "useParams() \u2192 " + JSON.stringify(params)),
        h(Link, { to: "/items" }, "\u2190 All items")
      );
    }

    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(MiniNav, { items: [{ to: "/items", label: "Items" }] }),
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, { path: "/items", element: h(List) }),
          h(Route, { path: "/items/:id", element: h(Detail) }),
          h(Route, { path: "/", element: h(List) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/items"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* E4 — useNavigate: push, replace, back                               */
  /* ------------------------------------------------------------------ */
  function UseNavigateDemo() {
    function App() {
      var navigate = useNavigate();
      var loc = useLocation();
      var type = useNavigationType();
      return h(
        "div",
        { className: "demo-inner" },
        h(PathBar),
        h("p", { className: "demo-note" }, "The last navigation was a " + type + " (push adds an entry, replace swaps the current one)."),
        h(
          "div",
          { className: "btn-row" },
          h("button", { type: "button", className: "btn", onClick: function () { navigate("/dashboard"); } }, "push /dashboard"),
          h("button", { type: "button", className: "btn", onClick: function () { navigate("/dashboard", { replace: true }); } }, "replace /dashboard"),
          h("button", { type: "button", className: "btn", onClick: function () { navigate(-1); } }, "back (-1)"),
          h("button", { type: "button", className: "btn btn-text", onClick: function () { navigate("/login"); } }, "reset to /login")
        ),
        h(
          Routes,
          null,
          h(Route, {
            path: "/login",
            element: h(DemoPage, { title: "Login", text: "A successful login usually calls navigate('/dashboard') or the replace version." })
          }),
          h(Route, {
            path: "/dashboard",
            element: h(DemoPage, { title: "Dashboard", text: "You are here at " + loc.pathname + ". Try Back, then check which page you land on." })
          }),
          h(Route, { path: "*", element: h(DemoPage, { title: "Somewhere else", text: "Use the buttons above to move around." }) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/login"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Demo 05 — nested routes with Outlet                                 */
  /* ------------------------------------------------------------------ */
  function NestedDemo() {
    function DemoLayout() {
      return h(
        "div",
        { className: "demo-shell" },
        h("div", { className: "demo-banner" }, "Shared header — rendered once by the layout route"),
        h(MiniNav, {
          items: [
            { to: "/", label: "Home", end: true },
            { to: "/team", label: "Team" },
            { to: "/pricing", label: "Pricing" }
          ]
        }),
        h("div", { className: "demo-slot" }, h(Outlet)),
        h("div", { className: "demo-banner demo-banner--foot" }, "Shared footer — also outside the Outlet")
      );
    }

    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(PathBar),
        h(
          Routes,
          null,
          h(
            Route,
            { path: "/", element: h(DemoLayout) },
            h(Route, { index: true, element: h(DemoPage, { title: "Home", text: "The only thing that changes between routes is what sits in the Outlet." }) }),
            h(Route, { path: "team", element: h(DemoPage, { title: "Team", text: "Header and footer stayed put; only this block was replaced." }) }),
            h(Route, { path: "pricing", element: h(DemoPage, { title: "Pricing", text: "Same layout, different child route." }) })
          ),
          h(Route, { path: "*", element: h(DemoPage, { title: "404", text: "Unknown path." }) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Demo 06 — useSearchParams                                           */
  /* ------------------------------------------------------------------ */
  var RESOURCES = [
    { id: "r1", name: "Flexbox cheat sheet", kind: "CSS", price: 0 },
    { id: "r2", name: "Router deep links", kind: "React", price: 6 },
    { id: "r3", name: "useEffect cleanup lab", kind: "React", price: 9 },
    { id: "r4", name: "Grid in three layouts", kind: "CSS", price: 4 },
    { id: "r5", name: "Fetch and abort", kind: "API", price: 7 }
  ];

  function SearchParamsDemo() {
    function App() {
      var paramsState = useSearchParams();
      var params = paramsState[0];
      var setParams = paramsState[1];
      var q = params.get("q") || "";
      var sort = params.get("sort") || "name";

      var shown = RESOURCES.filter(function (r) {
        return r.name.toLowerCase().indexOf(q.toLowerCase()) !== -1;
      }).sort(function (a, b) {
        if (sort === "price") return a.price - b.price;
        return a.name < b.name ? -1 : 1;
      });

      function update(nextQ, nextSort) {
        setParams({ q: nextQ, sort: nextSort });
      }

      return h(
        "div",
        { className: "demo-inner" },
        h(PathBar),
        h(
          "div",
          { className: "demo-row" },
          h("label", { className: "visually-hidden", htmlFor: "sp-q" }, "Search resources"),
          h("input", {
            id: "sp-q",
            className: "field-input",
            value: q,
            placeholder: "Search resources\u2026",
            onChange: function (e) { update(e.target.value, sort); }
          }),
          h("button", { type: "button", className: "btn", onClick: function () { update(q, "name"); } }, "Sort A\u2013Z"),
          h("button", { type: "button", className: "btn", onClick: function () { update(q, "price"); } }, "Sort by price")
        ),
        h(
          "ul",
          { className: "demo-list" },
          shown.map(function (r) {
            return h(
              "li",
              { key: r.id },
              h("span", null, r.name),
              h("span", { className: "demo-meta" }, r.kind + " \u00b7 " + (r.price === 0 ? "free" : "$" + r.price))
            );
          })
        ),
        shown.length === 0 && h("p", { className: "demo-note" }, "Nothing matched \u201c" + q + "\u201d."),
        h("p", { className: "demo-note" }, "Reload the page and the filter survives, because it lives in the URL, not in state.")
      );
    }
    return h(MemoryRouter, { initialEntries: ["/resources"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Demo 07 — protected routes                                          */
  /* ------------------------------------------------------------------ */
  function ProtectedDemo() {
    var authState = useState(false);
    var signedIn = authState[0];
    var setSignedIn = authState[1];

    function Login() {
      var navigate = useNavigate();
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Login"),
        h("p", null, "This demo keeps the session in state. A real app checks a token or a session cookie on the server."),
        h(
          "button",
          {
            type: "button",
            className: "btn btn-primary",
            onClick: function () {
              setSignedIn(true);
              navigate("/dashboard", { replace: true });
            }
          },
          "Sign in"
        )
      );
    }

    function Guard() {
      return signedIn ? h(Outlet) : h(Navigate, { to: "/login", replace: true });
    }

    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(MiniNav, {
          items: [
            { to: "/login", label: "Login" },
            { to: "/dashboard", label: "Dashboard" },
            { to: "/settings", label: "Settings" }
          ]
        }),
        h(PathBar),
        h(
          "div",
          { className: "demo-row" },
          h(
            "label",
            { className: "demo-check" },
            h("input", {
              type: "checkbox",
              checked: signedIn,
              onChange: function (e) { setSignedIn(e.target.checked); }
            }),
            " Signed in"
          ),
          signedIn && h("button", { type: "button", className: "btn btn-text", onClick: function () { setSignedIn(false); } }, "Sign out")
        ),
        h(
          Routes,
          null,
          h(Route, { path: "/login", element: h(Login) }),
          h(
            Route,
            { element: h(Guard) },
            h(Route, { path: "/dashboard", element: h(DemoPage, { title: "Dashboard", text: "Protected: you only see this because signedIn is true." }) }),
            h(Route, { path: "/settings", element: h(DemoPage, { title: "Settings", text: "Same guard, second private page." }) })
          ),
          h(Route, { path: "*", element: h(Navigate, { to: "/login", replace: true }) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/dashboard"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Challenge — a four-page SPA                                         */
  /* ------------------------------------------------------------------ */
  var SPRINT_SESSIONS = [
    { id: "arrays", title: "Array methods drill", topic: "JavaScript", minutes: 45, summary: "map, filter, reduce \u2014 twenty small problems, no loops allowed.", takeaway: "reduce is just a loop with a return value you actually keep." },
    { id: "effects", title: "useEffect cleanup lab", topic: "React", minutes: 60, summary: "A timer and a fetch that both leak until you add a cleanup function.", takeaway: "Every effect that starts something needs a way to stop it." },
    { id: "grid", title: "Grid in three layouts", topic: "CSS", minutes: 30, summary: "Card wall, sidebar, and a two-column article with one grid each.", takeaway: "auto-fit + minmax replaces most media queries I used to write." },
    { id: "routes", title: "Router deep links", topic: "React", minutes: 50, summary: "A four-page app where every state is in the URL.", takeaway: "If a view can be shared, its state belongs in the URL." }
  ];

  function ChallengeDemo() {
    function SprintLayout() {
      return h(
        "div",
        { className: "demo-shell" },
        h(
          "div",
          { className: "sprint-head" },
          h("strong", null, "Study Sprint"),
          h(
            "nav",
            { className: "demo-nav", "aria-label": "Study Sprint pages" },
            [
              { to: "/", label: "Home", end: true },
              { to: "/about", label: "About" },
              { to: "/sessions", label: "Sessions" },
              { to: "/sessions/arrays", label: "One session" },
              { to: "/nowhere", label: "404" }
            ].map(function (i) {
              return h(
                NavLink,
                {
                  key: i.to,
                  to: i.to,
                  end: i.end,
                  className: function (state) { return state.isActive ? "is-active" : ""; }
                },
                i.label
              );
            })
          )
        ),
        h(PathBar),
        h("div", { className: "demo-slot" }, h(Outlet))
      );
    }

    function Home() {
      var topics = {};
      SPRINT_SESSIONS.forEach(function (s) { topics[s.topic] = true; });
      var minutes = SPRINT_SESSIONS.reduce(function (sum, s) { return sum + s.minutes; }, 0);
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Plan the week, then log what actually happened."),
        h("p", null, "Four sessions, three topics, one page each \u2014 a small app to practise routes, params and a filtered list."),
        h(
          "div",
          { className: "mini-grid" },
          h("div", { className: "mini-card" }, h("strong", null, SPRINT_SESSIONS.length), h("span", null, "sessions")),
          h("div", { className: "mini-card" }, h("strong", null, Object.keys(topics).length), h("span", null, "topics")),
          h("div", { className: "mini-card" }, h("strong", null, minutes + " min"), h("span", null, "planned"))
        ),
        h(Link, { className: "btn", to: "/sessions" }, "Open the session list")
      );
    }

    function About() {
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "About this app"),
        h("p", null, "Built for the React Router challenge: a shared layout, active nav links, a parameterised detail page and a catch-all 404."),
        h(
          "ul",
          { className: "point-list" },
          h("li", null, "Data lives in one array, not in the markup."),
          h("li", null, "The list filters by topic without leaving the route."),
          h("li", null, "The detail page reads :id and offers a real Back button.")
        )
      );
    }

    function Sessions() {
      var filterState = useState("All");
      var filter = filterState[0];
      var setFilter = filterState[1];
      var topics = ["All"];
      SPRINT_SESSIONS.forEach(function (s) {
        if (topics.indexOf(s.topic) === -1) topics.push(s.topic);
      });
      var shown = filter === "All"
        ? SPRINT_SESSIONS
        : SPRINT_SESSIONS.filter(function (s) { return s.topic === filter; });

      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Sessions"),
        h(
          "div",
          { className: "filter-row" },
          topics.map(function (t) {
            return h(
              "button",
              {
                key: t,
                type: "button",
                className: "chip",
                "aria-pressed": filter === t,
                onClick: function () { setFilter(t); }
              },
              t
            );
          })
        ),
        h(
          "div",
          { className: "mini-grid" },
          shown.map(function (s) {
            return h(
              "div",
              { className: "mini-card", key: s.id },
              h("strong", null, h(Link, { to: "/sessions/" + s.id }, s.title)),
              h("span", null, s.topic + " \u00b7 " + s.minutes + " min")
            );
          })
        ),
        shown.length === 0 && h("p", { className: "demo-note" }, "No sessions in this topic yet.")
      );
    }

    function SessionDetail() {
      var params = useParams();
      var navigate = useNavigate();
      var session = SPRINT_SESSIONS.filter(function (s) { return s.id === params.id; })[0];

      if (!session) {
        return h(
          "div",
          { className: "demo-page" },
          h("h4", null, "No session with id \u201c" + params.id + "\u201d"),
          h("p", null, "useParams gave a value that is not in the data array."),
          h(Link, { to: "/sessions" }, "\u2190 Back to the list")
        );
      }

      return h(
        "div",
        { className: "demo-page" },
        h(
          "div",
          { className: "btn-row" },
          h("button", { type: "button", className: "btn", onClick: function () { navigate(-1); } }, "\u2190 Back"),
          h(Link, { className: "btn-text", to: "/sessions" }, "All sessions")
        ),
        h("h4", null, session.title),
        h("p", null, session.summary),
        h("div", { className: "demo-code" }, "useParams() \u2192 " + JSON.stringify(params)),
        h("p", { className: "demo-note" }, "Takeaway: " + session.takeaway),
        h("p", { className: "demo-note" }, session.topic + " \u00b7 " + session.minutes + " minutes")
      );
    }

    function NotFound() {
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "404 \u2014 no route matched"),
        h("p", null, "The catch-all route inside the layout still shows the nav, so the visitor can get back."),
        h(Link, { to: "/" }, "Go home")
      );
    }

    function App() {
      return h(
        Routes,
        null,
        h(
          Route,
          { path: "/", element: h(SprintLayout) },
          h(Route, { index: true, element: h(Home) }),
          h(Route, { path: "about", element: h(About) }),
          h(Route, { path: "sessions", element: h(Sessions) }),
          h(Route, { path: "sessions/:id", element: h(SessionDetail) }),
          h(Route, { path: "*", element: h(NotFound) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Mount everything                                                    */
  /* ------------------------------------------------------------------ */
  mount("e1-setup", SetupDemo);
  mount("e2-link-navlink", LinkVsNavLinkDemo);
  mount("e3-params", UseParamsDemo);
  mount("e4-navigate", UseNavigateDemo);
  mount("d5-nested", NestedDemo);
  mount("d6-search-params", SearchParamsDemo);
  mount("d7-protected", ProtectedDemo);
  mount("challenge", ChallengeDemo);
})();
