/* Mount the catalog with a hash router so every route works on GitHub Pages. */
(function () {
  "use strict";
  var root = document.getElementById("root");
  if (!root || !window.CourseCatalog) return;
  window.CC_STANDALONE = true;
  ReactDOM.createRoot(root).render(
    React.createElement(
      window.ReactRouterDOM.HashRouter,
      null,
      React.createElement(window.CourseCatalog.Routes)
    )
  );
})();
