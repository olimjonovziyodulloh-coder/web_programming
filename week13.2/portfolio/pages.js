/* Pages for the portfolio SPA. Every page is a plain function component. */
(function () {
  "use strict";

  var h = React.createElement;
  var RR = window.ReactRouterDOM;
  var Link = RR.Link;
  var useParams = RR.useParams;
  var useNavigate = RR.useNavigate;

  var DATA = window.PORTFOLIO_DATA;
  var P = DATA.profile;

  var Pages = {};

  function ProjectCard(props) {
    var p = props.project;
    return h(
      "article",
      { className: "card project-card" },
      h(
        "div",
        { className: "card-top" },
        h("span", { className: "tag" }, p.group ? "Group" : "Solo"),
        h("span", { className: "card-year" }, p.year)
      ),
      h("h3", null, h(Link, { to: "/projects/" + p.id }, p.title)),
      h("p", { className: "card-text" }, p.summary),
      h(
        "ul",
        { className: "tech-list" },
        p.tech.map(function (t) {
          return h("li", { key: t }, t);
        })
      ),
      h(Link, { className: "card-link", to: "/projects/" + p.id }, "Read the case \u2192")
    );
  }

  /* ------------------------------------------------------------------ */
  /* Home                                                                */
  /* ------------------------------------------------------------------ */
  Pages.Home = function Home() {
    var featured = DATA.projects.slice(0, 3);
    return h(
      "div",
      { className: "page" },
      h(
        "section",
        { className: "hero" },
        h("p", { className: "kicker" }, "Portfolio \u00b7 React Router"),
        h("h1", null, "I build small things, then make them work."),
        h("p", { className: "hero-text" }, P.bio),
        h(
          "div",
          { className: "btn-row" },
          h(Link, { className: "btn btn-primary", to: "/projects" }, "See the projects"),
          h(Link, { className: "btn", to: "/contact" }, "Write to me")
        )
      ),
      h(
        "section",
        { className: "stat-grid", "aria-label": "Quick facts" },
        DATA.stats.map(function (s) {
          return h(
            "div",
            { className: "stat", key: s.label },
            h("p", { className: "stat-value" }, s.value),
            h("p", { className: "stat-label" }, s.label),
            h("p", { className: "stat-note" }, s.note)
          );
        })
      ),
      h(
        "section",
        { className: "block" },
        h(
          "div",
          { className: "block-head" },
          h("h2", null, "Recent work"),
          h(Link, { className: "block-link", to: "/projects" }, "All projects \u2192")
        ),
        h(
          "div",
          { className: "card-grid" },
          featured.map(function (p) {
            return h(ProjectCard, { key: p.id, project: p });
          })
        )
      )
    );
  };

  /* ------------------------------------------------------------------ */
  /* About                                                               */
  /* ------------------------------------------------------------------ */
  Pages.About = function About() {
    return h(
      "div",
      { className: "page" },
      h("p", { className: "kicker" }, "About"),
      h("h1", null, "A short version of me."),
      h(
        "div",
        { className: "about-grid" },
        h("img", { className: "about-photo", src: P.photo, alt: "Portrait of " + P.name }),
        h(
          "div",
          { className: "about-copy" },
          h("p", null, P.bio),
          h(
            "p",
            null,
            "I study " + P.course.split("\u00b7")[0].trim() + " and spend the rest of the week " +
              "turning class exercises into pages I would actually open twice."
          ),
          h("p", { className: "muted" }, P.role + " \u00b7 ID " + P.id)
        )
      ),
      h(
        "section",
        { className: "block" },
        h("h2", null, "Education"),
        h(
          "ul",
          { className: "timeline" },
          P.education.map(function (e) {
            return h(
              "li",
              { key: e.place + e.year },
              h("span", { className: "timeline-year" }, e.year),
              h("span", { className: "timeline-place" }, e.place),
              h("span", { className: "timeline-detail" }, e.detail)
            );
          })
        )
      ),
      h(
        "section",
        { className: "block" },
        h("h2", null, "Skills"),
        h(
          "ul",
          { className: "skill-list" },
          P.skills.map(function (s) {
            return h(
              "li",
              { key: s.name },
              h("strong", null, s.name),
              h("span", null, s.level)
            );
          })
        )
      )
    );
  };

  /* ------------------------------------------------------------------ */
  /* Projects (filter by tech)                                           */
  /* ------------------------------------------------------------------ */
  Pages.Projects = function Projects() {
    var filterState = React.useState("All");
    var filter = filterState[0];
    var setFilter = filterState[1];

    var techs = ["All"];
    DATA.projects.forEach(function (p) {
      p.tech.forEach(function (t) {
        if (techs.indexOf(t) === -1) techs.push(t);
      });
    });

    var shown = filter === "All"
      ? DATA.projects
      : DATA.projects.filter(function (p) { return p.tech.indexOf(filter) !== -1; });

    return h(
      "div",
      { className: "page" },
      h("p", { className: "kicker" }, "Projects"),
      h("h1", null, "Four builds, four lessons."),
      h(
        "div",
        { className: "filter-row", role: "group", "aria-label": "Filter projects by technology" },
        techs.map(function (t) {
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
      h("p", { className: "muted small" }, shown.length + " of " + DATA.projects.length + " projects shown"),
      h(
        "div",
        { className: "card-grid" },
        shown.map(function (p) {
          return h(ProjectCard, { key: p.id, project: p });
        })
      )
    );
  };

  /* ------------------------------------------------------------------ */
  /* Project detail (useParams + useNavigate)                            */
  /* ------------------------------------------------------------------ */
  Pages.ProjectDetail = function ProjectDetail() {
    var params = useParams();
    var navigate = useNavigate();
    var project = DATA.projects.filter(function (p) { return p.id === params.id; })[0];

    if (!project) {
      return h(
        "div",
        { className: "page" },
        h("p", { className: "kicker" }, "Project"),
        h("h1", null, "No project with id \u201c" + params.id + "\u201d."),
        h("p", { className: "hero-text" }, "The URL parameter did not match anything in data.js."),
        h(
          "div",
          { className: "btn-row" },
          h("button", { type: "button", className: "btn", onClick: function () { navigate(-1); } }, "\u2190 Back"),
          h(Link, { className: "btn btn-primary", to: "/projects" }, "All projects")
        )
      );
    }

    return h(
      "div",
      { className: "page" },
      h(
        "div",
        { className: "btn-row detail-back" },
        h("button", { type: "button", className: "btn", onClick: function () { navigate(-1); } }, "\u2190 Back"),
        h(Link, { className: "btn-text", to: "/projects" }, "All projects")
      ),
      h("p", { className: "kicker" }, project.year + " \u00b7 " + (project.group ? "Group project" : "Solo project")),
      h("h1", null, project.title),
      h("p", { className: "hero-text" }, project.summary),
      h(
        "ul",
        { className: "tech-list" },
        project.tech.map(function (t) {
          return h("li", { key: t }, t);
        })
      ),
      h("p", { className: "detail-text" }, project.detail),
      h(
        "section",
        { className: "block" },
        h("h2", null, "What I actually learned"),
        h(
          "ul",
          { className: "point-list" },
          project.highlights.map(function (point) {
            return h("li", { key: point }, point);
          })
        )
      ),
      h(
        "div",
        { className: "btn-row" },
        project.links.map(function (l) {
          return h("a", { key: l.href, className: "btn", href: l.href }, l.label);
        })
      ),
      h("p", { className: "muted small" }, "Route: /projects/:id \u2192 id = \u201c" + params.id + "\u201d")
    );
  };

  /* ------------------------------------------------------------------ */
  /* Contact (controlled form, logs to the console)                      */
  /* ------------------------------------------------------------------ */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var EMPTY = { name: "", email: "", message: "" };

  Pages.Contact = function Contact() {
    var formState = React.useState(EMPTY);
    var form = formState[0];
    var setForm = formState[1];
    var errorState = React.useState({});
    var errors = errorState[0];
    var setErrors = errorState[1];
    var sentState = React.useState("");
    var sent = sentState[0];
    var setSent = sentState[1];

    function handleChange(e) {
      var name = e.target.name;
      var value = e.target.value;
      setForm(function (prev) {
        var next = Object.assign({}, prev);
        next[name] = value;
        return next;
      });
      setErrors(function (prev) {
        var next = Object.assign({}, prev);
        next[name] = "";
        return next;
      });
      setSent("");
    }

    function handleSubmit(e) {
      e.preventDefault();
      var found = {};
      if (!form.name.trim()) found.name = "Please add your name.";
      if (!form.email.trim()) found.email = "Please add an email address.";
      else if (!EMAIL.test(form.email)) found.email = "That email address looks incomplete.";
      if (!form.message.trim()) found.message = "Please write a message.";
      setErrors(found);
      if (Object.keys(found).length > 0) return;
      console.log("[portfolio] contact form submitted", form);
      setSent("Thanks, " + form.name.trim() + ". The message was logged to the console.");
      setForm(EMPTY);
    }

    return h(
      "div",
      { className: "page" },
      h("p", { className: "kicker" }, "Contact"),
      h("h1", null, "Send a note."),
      h(
        "p",
        { className: "hero-text" },
        "This is a controlled React form. There is no server on GitHub Pages, so a valid submit " +
          "writes the message to the browser console instead of sending it."
      ),
      h(
        "form",
        { className: "contact-form", onSubmit: handleSubmit, noValidate: true },
        h(
          "div",
          { className: "field" },
          h("label", { htmlFor: "c-name" }, "Name"),
          h("input", {
            id: "c-name",
            name: "name",
            type: "text",
            value: form.name,
            onChange: handleChange,
            autoComplete: "name",
            "aria-invalid": errors.name ? "true" : "false",
            "aria-describedby": errors.name ? "c-name-error" : undefined
          }),
          errors.name && h("p", { className: "error", id: "c-name-error" }, errors.name)
        ),
        h(
          "div",
          { className: "field" },
          h("label", { htmlFor: "c-email" }, "Email"),
          h("input", {
            id: "c-email",
            name: "email",
            type: "email",
            value: form.email,
            onChange: handleChange,
            autoComplete: "email",
            "aria-invalid": errors.email ? "true" : "false",
            "aria-describedby": errors.email ? "c-email-error" : undefined
          }),
          errors.email && h("p", { className: "error", id: "c-email-error" }, errors.email)
        ),
        h(
          "div",
          { className: "field" },
          h("label", { htmlFor: "c-message" }, "Message"),
          h("textarea", {
            id: "c-message",
            name: "message",
            rows: 4,
            value: form.message,
            onChange: handleChange,
            "aria-invalid": errors.message ? "true" : "false",
            "aria-describedby": errors.message ? "c-message-error" : undefined
          }),
          errors.message && h("p", { className: "error", id: "c-message-error" }, errors.message)
        ),
        h("button", { type: "submit", className: "btn btn-primary" }, "Send"),
        h("p", { className: "form-status", role: "status" }, sent)
      ),
      h(
        "p",
        { className: "muted small" },
        "Direct: ",
        h("a", { href: "mailto:" + P.contact.email }, P.contact.email),
        " \u00b7 ",
        h("a", { href: P.contact.github }, "GitHub")
      )
    );
  };

  /* ------------------------------------------------------------------ */
  /* 404                                                                 */
  /* ------------------------------------------------------------------ */
  Pages.NotFound = function NotFound() {
    return h(
      "div",
      { className: "page page-center" },
      h("p", { className: "kicker" }, "404"),
      h("h1", null, "This route does not exist."),
      h(
        "p",
        { className: "hero-text" },
        "The catch-all route matched, so this page is the fallback for any unknown path."
      ),
      h(
        "div",
        { className: "btn-row" },
        h(Link, { className: "btn btn-primary", to: "/" }, "Back home"),
        h(Link, { className: "btn", to: "/projects" }, "Projects")
      )
    );
  };

  window.Pages = Pages;
})();
