/* Course Catalog — the practice challenge app. Works inside any React Router. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var Link = RR.Link;
  var NavLink = RR.NavLink;
  var Routes = RR.Routes;
  var Route = RR.Route;
  var Outlet = RR.Outlet;
  var useParams = RR.useParams;
  var useNavigate = RR.useNavigate;
  var useLocation = RR.useLocation;

  /* When the catalog is embedded in the week page there is no #root, and a
     second <main> landmark would be invalid, so the shell becomes plain divs. */
  var EMBEDDED = !document.getElementById("root");
  var SHELL = EMBEDDED ? "div" : "main";
  var FOOT = EMBEDDED ? "div" : "footer";

  var COURSES = [
    {
      id: 1,
      title: "Web Programming",
      instructor: "Dr. Toshpulatov",
      credits: 3,
      schedule: "Mon / Wed · 10:30",
      room: "Room 302",
      level: "Year 2",
      description:
        "HTML, CSS and JavaScript first, then React: components, state, effects, forms and client-side routing. Every week ends with a page you can open in a browser."
    },
    {
      id: 2,
      title: "Database Systems",
      instructor: "Dr. Kim",
      credits: 3,
      schedule: "Tue / Thu · 09:00",
      room: "Room 210",
      level: "Year 2",
      description:
        "Relational modelling, SQL from SELECT to joins, indexes, transactions and a first look at normalisation. The lab builds one schema across the whole semester."
    },
    {
      id: 3,
      title: "Mobile App Dev",
      instructor: "Dr. Lee",
      credits: 2,
      schedule: "Fri · 13:00",
      room: "Lab 4",
      level: "Year 3",
      description:
        "One codebase, two stores: React Native components, navigation, local storage and the small details that make a phone app feel native."
    },
    {
      id: 4,
      title: "Computer Networks",
      instructor: "Dr. Park",
      credits: 3,
      schedule: "Mon / Wed · 14:00",
      room: "Room 118",
      level: "Year 2",
      description:
        "Packets from cable to browser: TCP/IP layers, addressing, routing, DNS and what actually happens between typing a URL and seeing a page."
    },
    {
      id: 5,
      title: "Data Structures",
      instructor: "Dr. Choi",
      credits: 3,
      schedule: "Tue / Thu · 11:00",
      room: "Room 205",
      level: "Year 2",
      description:
        "Lists, stacks, queues, trees, hash tables and graphs, each implemented once by hand and then used to solve a real problem with a complexity budget."
    }
  ];

  function findCourse(id) {
    return COURSES.filter(function (c) { return String(c.id) === String(id); })[0];
  }

  /* ------------------------------------------------------------------ */
  /* Layout                                                              */
  /* ------------------------------------------------------------------ */
  function Layout() {
    var location = useLocation();

    React.useEffect(function () {
      if (!window.CC_STANDALONE) return;
      var page = location.pathname === "/" ? "Home" : location.pathname.split("/")[1];
      document.title = page.charAt(0).toUpperCase() + page.slice(1) + " · Course Catalog";
    }, [location.pathname]);

    return h(
      "div",
      { className: "cc-app" },
      h(
        "header",
        { className: "cc-header" },
        h(
          Link,
          { className: "cc-brand", to: "/" },
          h("span", { className: "cc-brand-mark", "aria-hidden": "true" }, "CC"),
          h("span", null, "Course Catalog")
        ),
        h(
          "nav",
          { className: "cc-nav", "aria-label": "Course catalog" },
          [
            { to: "/", label: "Home", end: true },
            { to: "/courses", label: "Courses" },
            { to: "/about", label: "About" }
          ].map(function (item) {
            return h(
              NavLink,
              {
                key: item.to,
                to: item.to,
                end: item.end,
                className: function (state) { return state.isActive ? "is-active" : ""; }
              },
              item.label
            );
          })
        )
      ),
      h(SHELL, { className: "cc-main" }, h(Outlet)),
      h(
        FOOT,
        { className: "cc-footer" },
        h("p", null, "Course Catalog · React Router practice · Web Programming K0126_002")
      )
    );
  }

  /* ------------------------------------------------------------------ */
  /* Home                                                                */
  /* ------------------------------------------------------------------ */
  function Home() {
    return h(
      "div",
      { className: "cc-page" },
      h("p", { className: "cc-kicker" }, "Welcome"),
      h("h1", { className: "cc-h1" }, "Five courses, five routes."),
      h(
        "p",
        { className: "cc-text" },
        "This is the practice challenge app: a home page, a course list, a detail page for each " +
          "course, an about page and a 404. Every page is a route, and the navbar marks where you are."
      ),
      h(
        "div",
        { className: "cc-actions" },
        h(Link, { className: "cc-btn cc-btn--primary", to: "/courses" }, "Browse courses"),
        h(Link, { className: "cc-btn", to: "/about" }, "About this app")
      ),
      h(
        "div",
        { className: "cc-grid" },
        h(
          "div",
          { className: "cc-card" },
          h("strong", null, COURSES.length),
          h("span", null, "courses in the catalog")
        ),
        h(
          "div",
          { className: "cc-card" },
          h("strong", null, "5"),
          h("span", null, "routes plus a 404")
        ),
        h(
          "div",
          { className: "cc-card" },
          h("strong", null, "0"),
          h("span", null, "page reloads")
        )
      )
    );
  }

  /* ------------------------------------------------------------------ */
  /* Courses                                                             */
  /* ------------------------------------------------------------------ */
  function Courses() {
    return h(
      "div",
      { className: "cc-page" },
      h("p", { className: "cc-kicker" }, "Courses"),
      h("h1", { className: "cc-h1" }, "Everything on offer this term."),
      h("p", { className: "cc-text" }, "Each row links to its own detail page at /courses/:id."),
      h(
        "ul",
        { className: "cc-course-list" },
        COURSES.map(function (course) {
          return h(
            "li",
            { key: course.id, className: "cc-course" },
            h(
              "div",
              { className: "cc-course-main" },
              h("h2", { className: "cc-course-title" }, h(Link, { to: "/courses/" + course.id }, course.title)),
              h("p", { className: "cc-course-meta" }, course.instructor + " · " + course.credits + " credits")
            ),
            h(Link, { className: "cc-course-link", to: "/courses/" + course.id }, "View \u2192")
          );
        })
      )
    );
  }

  /* ------------------------------------------------------------------ */
  /* Course detail                                                       */
  /* ------------------------------------------------------------------ */
  function CourseDetail() {
    var params = useParams();
    var navigate = useNavigate();
    var course = findCourse(params.id);

    if (!course) {
      return h(
        "div",
        { className: "cc-page" },
        h("p", { className: "cc-kicker" }, "Course"),
        h("h1", { className: "cc-h1" }, "No course with id \u201c" + params.id + "\u201d"),
        h("p", { className: "cc-text" }, "useParams returned a value that is not in the courses array."),
        h(
          "div",
          { className: "cc-actions" },
          h("button", { type: "button", className: "cc-btn", onClick: function () { navigate(-1); } }, "\u2190 Back"),
          h(Link, { className: "cc-btn cc-btn--primary", to: "/courses" }, "All courses")
        )
      );
    }

    return h(
      "div",
      { className: "cc-page" },
      h(
        "div",
        { className: "cc-actions" },
        h("button", { type: "button", className: "cc-btn", onClick: function () { navigate(-1); } }, "\u2190 Back"),
        h(Link, { className: "cc-btn--text", to: "/courses" }, "All courses")
      ),
      h("p", { className: "cc-kicker" }, course.level + " \u00b7 " + course.credits + " credits"),
      h("h1", { className: "cc-h1" }, course.title),
      h("p", { className: "cc-text" }, course.description),
      h(
        "dl",
        { className: "cc-facts" },
        h("div", null, h("dt", null, "Instructor"), h("dd", null, course.instructor)),
        h("div", null, h("dt", null, "Schedule"), h("dd", null, course.schedule)),
        h("div", null, h("dt", null, "Room"), h("dd", null, course.room)),
        h("div", null, h("dt", null, "Credits"), h("dd", null, String(course.credits)))
      ),
      h("p", { className: "cc-muted" }, "Route: /courses/:id \u2192 id = \u201c" + params.id + "\u201d")
    );
  }

  /* ------------------------------------------------------------------ */
  /* About                                                               */
  /* ------------------------------------------------------------------ */
  function About() {
    return h(
      "div",
      { className: "cc-page" },
      h("p", { className: "cc-kicker" }, "About"),
      h("h1", { className: "cc-h1" }, "A small app, built to practise routing."),
      h(
        "p",
        { className: "cc-text" },
        "The catalog is one React tree with a single layout. The navbar and footer render once; " +
          "only the Outlet changes when the URL changes. There is no server, so the data lives in " +
          "one array and the router does the rest."
      ),
      h(
        "ul",
        { className: "cc-points" },
        h("li", null, "Home, Courses, About and the detail page share one layout."),
        h("li", null, "NavLink adds the active style to the current page."),
        h("li", null, "useParams reads :id, useNavigate(-1) goes back one page."),
        h("li", null, "path=\"*\" catches every unknown URL.")
      ),
      h(
        "div",
        { className: "cc-actions" },
        h(Link, { className: "cc-btn cc-btn--primary", to: "/courses" }, "See the courses"),
        h(Link, { className: "cc-btn", to: "/" }, "Home")
      )
    );
  }

  /* ------------------------------------------------------------------ */
  /* 404                                                                 */
  /* ------------------------------------------------------------------ */
  function NotFound() {
    return h(
      "div",
      { className: "cc-page cc-page--center" },
      h("p", { className: "cc-kicker" }, "404"),
      h("h1", { className: "cc-h1" }, "That page is not in the catalog."),
      h("p", { className: "cc-text" }, "The catch-all route matched, so this is the fallback page for any unknown URL."),
      h(
        "div",
        { className: "cc-actions" },
        h(Link, { className: "cc-btn cc-btn--primary", to: "/" }, "\u2190 Back to home"),
        h(Link, { className: "cc-btn", to: "/courses" }, "Courses")
      )
    );
  }

  /* ------------------------------------------------------------------ */
  /* Route table                                                         */
  /* ------------------------------------------------------------------ */
  function CatalogRoutes() {
    return h(
      Routes,
      null,
      h(
        Route,
        { path: "/", element: h(Layout) },
        h(Route, { index: true, element: h(Home) }),
        h(Route, { path: "courses", element: h(Courses) }),
        h(Route, { path: "courses/:id", element: h(CourseDetail) }),
        h(Route, { path: "about", element: h(About) }),
        h(Route, { path: "*", element: h(NotFound) })
      )
    );
  }

  window.COURSES = COURSES;
  window.CourseCatalog = {
    Routes: CatalogRoutes,
    Layout: Layout,
    Home: Home,
    Courses: Courses,
    CourseDetail: CourseDetail,
    About: About,
    NotFound: NotFound
  };
})();
