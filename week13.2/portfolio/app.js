/* Routes for the portfolio SPA. HashRouter keeps deep links working on GitHub Pages. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var HashRouter = RR.HashRouter;
  var Routes = RR.Routes;
  var Route = RR.Route;

  var Layout = window.Layout;
  var Pages = window.Pages;

  function App() {
    return h(
      Routes,
      null,
      h(
        Route,
        { path: "/", element: h(Layout) },
        h(Route, { index: true, element: h(Pages.Home) }),
        h(Route, { path: "about", element: h(Pages.About) }),
        h(Route, { path: "projects", element: h(Pages.Projects) }),
        h(Route, { path: "projects/:id", element: h(Pages.ProjectDetail) }),
        h(Route, { path: "contact", element: h(Pages.Contact) }),
        h(Route, { path: "*", element: h(Pages.NotFound) })
      )
    );
  }

  var root = document.getElementById("root");
  if (root) {
    ReactDOM.createRoot(root).render(h(HashRouter, null, h(App)));
  }
})();
