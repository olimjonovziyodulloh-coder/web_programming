(function () {
  "use strict";

  if (!window.React || !window.ReactDOM || !window.ReactRouterDOM) return;

  var h = React.createElement;
  var useState = React.useState;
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
  var useNavigationType = RR.useNavigationType;

  function mount(name, Component) {
    var node = document.querySelector('[data-demo="' + name + '"]');
    if (!node) return;
    ReactDOM.createRoot(node).render(h(Component));
  }

  /* ------------------------------------------------------------------ */
  /* Shared demo pieces                                                  */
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
  /* Exercise 1 — Link vs <a href>                                       */
  /* ------------------------------------------------------------------ */
  function LinkVsAnchorDemo() {
    function App() {
      var countState = useState(0);
      var count = countState[0];
      var setCount = countState[1];
      var started = useRef(new Date().toLocaleTimeString());

      return h(
        "div",
        { className: "demo-inner" },
        h(
          "div",
          { className: "demo-row" },
          h("span", { className: "demo-badge" }, "clicks: " + count),
          h("span", { className: "demo-badge" }, "session started " + started.current),
          h(
            "button",
            { type: "button", className: "btn", onClick: function () { setCount(function (c) { return c + 1; }); } },
            "Add a click"
          )
        ),
        h("p", { className: "demo-note" }, "Add a few clicks, then change page with the links below."),
        h(MiniNav, {
          items: [
            { to: "/", label: "Profile", end: true },
            { to: "/settings", label: "Settings" }
          ]
        }),
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, {
            path: "/",
            element: h(DemoPage, {
              title: "Profile",
              text: "Still " + count + " clicks and the same start time. Link kept the React state; a plain <a href> would have fetched a new document and reset both."
            })
          }),
          h(Route, {
            path: "/settings",
            element: h(DemoPage, {
              title: "Settings",
              text: "Still " + count + " clicks. Nothing was reloaded, so nothing was lost."
            })
          })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Exercise 2 — two params in one path                                 */
  /* ------------------------------------------------------------------ */
  function TwoParamsDemo() {
    function Review() {
      var params = useParams();
      var productId = params.productId;
      var reviewId = params.reviewId;
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Review #" + reviewId + " on product #" + productId),
        h("div", { className: "demo-code" }, "const { productId, reviewId } = useParams()"),
        h("div", { className: "demo-code" }, "useParams() \u2192 " + JSON.stringify(params)),
        h(
          "p",
          { className: "demo-note" },
          "Both values are strings: productId + 1 would give \u201c" + (productId + 1) + "\u201d, so use Number(productId) + 1 = " + (Number(productId) + 1) + "."
        ),
        h("p", { className: "demo-note" }, "Route: /products/:productId/reviews/:reviewId")
      );
    }

    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(MiniNav, {
          items: [
            { to: "/products/42/reviews/7", label: "42 / 7" },
            { to: "/products/9/reviews/3", label: "9 / 3" }
          ]
        }),
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, { path: "/products/:productId/reviews/:reviewId", element: h(Review) }),
          h(Route, {
            path: "*",
            element: h(DemoPage, { title: "Pick a review", text: "Use one of the two links above to fill both params." })
          })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/products/42/reviews/7"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Exercise 3 — replace after a submit                                 */
  /* ------------------------------------------------------------------ */
  function ReplaceAfterSubmitDemo() {
    function Checkout() {
      var navigate = useNavigate();
      var emailState = useState("");
      var email = emailState[0];
      var setEmail = emailState[1];
      return h(
        "form",
        {
          className: "demo-page",
          onSubmit: function (e) {
            e.preventDefault();
            navigate("/success", { replace: true });
          }
        },
        h("h4", null, "Checkout"),
        h("label", { className: "visually-hidden", htmlFor: "co-email" }, "Email"),
        h("input", {
          id: "co-email",
          className: "field-input",
          type: "email",
          value: email,
          placeholder: "you@example.com",
          onChange: function (e) { setEmail(e.target.value); }
        }),
        h("button", { type: "submit", className: "btn btn-primary" }, "Pay and continue"),
        h("p", { className: "demo-note" }, "Submitting calls navigate('/success', { replace: true }).")
      );
    }

    function Success() {
      var navigate = useNavigate();
      return h(
        "div",
        { className: "demo-page" },
        h("h4", null, "Order confirmed"),
        h("p", null, "The checkout entry was replaced, so it is no longer in the history stack."),
        h(
          "div",
          { className: "btn-row" },
          h("button", { type: "button", className: "btn", onClick: function () { navigate(-1); } }, "Press Back (-1)"),
          h(Link, { className: "btn-text", to: "/checkout" }, "Back to checkout")
        ),
        h("p", { className: "demo-note" }, "Back lands on the cart, not on the form you just sent.")
      );
    }

    function Cart() {
      return h(DemoPage, {
        title: "Cart",
        text: "This page sits under the checkout in history. Press Back from the confirmation and you arrive here."
      });
    }

    function App() {
      return h(
        "div",
        { className: "demo-inner" },
        h(PathBar),
        h(
          Routes,
          null,
          h(Route, { path: "/cart", element: h(Cart) }),
          h(Route, { path: "/checkout", element: h(Checkout) }),
          h(Route, { path: "/success", element: h(Success) }),
          h(Route, { path: "*", element: h(DemoPage, { title: "Somewhere else", text: "Start from the cart." }) })
        )
      );
    }
    return h(
      MemoryRouter,
      { initialEntries: ["/cart", "/checkout"], initialIndex: 1 },
      h(App)
    );
  }

  /* ------------------------------------------------------------------ */
  /* Exercise 4 — Outlet                                                 */
  /* ------------------------------------------------------------------ */
  function OutletDemo() {
    function DemoLayout() {
      return h(
        "div",
        { className: "demo-shell" },
        h("div", { className: "demo-banner" }, "Navbar — rendered by the layout, outside the Outlet"),
        h(MiniNav, {
          items: [
            { to: "/", label: "Home", end: true },
            { to: "/team", label: "Team" },
            { to: "/pricing", label: "Pricing" }
          ]
        }),
        h("div", { className: "demo-slot" }, h(Outlet)),
        h("div", { className: "demo-banner demo-banner--foot" }, "Footer — also outside the Outlet")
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
            h(Route, { index: true, element: h(DemoPage, { title: "Home", text: "Only the block between the two banners is swapped by the router." }) }),
            h(Route, { path: "team", element: h(DemoPage, { title: "Team", text: "The navbar and footer did not re-render \u2014 they sit outside the Outlet." }) }),
            h(Route, { path: "pricing", element: h(DemoPage, { title: "Pricing", text: "Same layout, different child route." }) })
          ),
          h(Route, { path: "*", element: h(DemoPage, { title: "404", text: "Unknown path." }) })
        )
      );
    }
    return h(MemoryRouter, { initialEntries: ["/"] }, h(App));
  }

  /* ------------------------------------------------------------------ */
  /* Practice challenge — the Course Catalog app                         */
  /* ------------------------------------------------------------------ */
  function CatalogDemo() {
    return h(MemoryRouter, { initialEntries: ["/"] }, h(window.CourseCatalog.Routes));
  }

  /* ------------------------------------------------------------------ */
  /* Mount everything                                                    */
  /* ------------------------------------------------------------------ */
  mount("ex1-link", LinkVsAnchorDemo);
  mount("ex2-params", TwoParamsDemo);
  mount("ex3-replace", ReplaceAfterSubmitDemo);
  mount("ex4-outlet", OutletDemo);
  mount("challenge", CatalogDemo);
})();
