(function () {
  "use strict";

  if (!window.React || !window.ReactDOM) {
    document.getElementById("course-feedback-root").innerHTML =
      '<p class="demo-fallback">This form needs JavaScript.</p>';
    return;
  }

  var h = React.createElement;
  var useState = React.useState;

  var RATINGS = [
    { value: 5, label: "Excellent" },
    { value: 4, label: "Good" },
    { value: 3, label: "Okay" },
    { value: 2, label: "Poor" },
    { value: 1, label: "Very poor" }
  ];
  var TOPICS = ["HTML", "CSS", "JavaScript", "Git", "React"];
  var MAX = 300;
  var EMPTY = { name: "", studentId: "", rating: "", topics: [], comments: "", anonymous: false };

  function CourseFeedback() {
    var formState = useState(EMPTY);
    var form = formState[0];
    var setForm = formState[1];
    var errorsState = useState({});
    var errors = errorsState[0];
    var setErrors = errorsState[1];
    var sentState = useState(false);
    var sent = sentState[0];
    var setSent = sentState[1];

    var missing = form.anonymous
      ? !form.rating
      : (!form.name.trim() || !form.studentId || !form.rating);

    function handleChange(e) {
      var t = e.target;
      var name = t.name;
      var value = t.value;
      var type = t.type;
      var checked = t.checked;
      setForm(function (prev) {
        if (type === "checkbox" && name === "topics") {
          return Object.assign({}, prev, {
            topics: checked ? prev.topics.concat([value]) : prev.topics.filter(function (x) { return x !== value; })
          });
        }
        if (type === "checkbox" && name === "anonymous") {
          return Object.assign({}, prev, { anonymous: checked });
        }
        return Object.assign({}, prev, { [name]: value });
      });
      setErrors(function (prev) { var n = Object.assign({}, prev); n[name] = undefined; return n; });
    }

    function handleSubmit(e) {
      e.preventDefault();
      var found = {};
      if (!form.anonymous) {
        if (!form.name.trim()) found.name = "Name is required.";
        if (!/^\d{8}$/.test(form.studentId)) found.studentId = "Student ID must be exactly 8 digits.";
      }
      if (!form.rating) found.rating = "Choose a rating.";
      setErrors(found);
      if (Object.keys(found).length === 0) setSent(true);
    }

    if (sent) {
      var who = form.anonymous ? "an anonymous student" : form.name.trim();
      return h("div", { className: "spider-form spider--done" },
        h("p", { className: "spider-eyebrow" }, "Feedback received"),
        h("h3", { className: "spider-title" }, "Thank you, " + who + "!"),
        h("p", { className: "spider-hint" }, "Your feedback was recorded."),
        h("button", { type: "button", className: "spider-btn", onClick: function () { setForm(EMPTY); setSent(false); } }, "Give more feedback"));
    }

    return h("form", { className: "spider-form", onSubmit: handleSubmit, noValidate: true },
      h("p", { className: "spider-eyebrow" }, "Course Evaluation"),
      h("h3", { className: "spider-title" }, "Share your feedback"),

      h("label", { className: "anon-toggle" },
        h("input", { type: "checkbox", name: "anonymous", checked: form.anonymous, onChange: handleChange }),
        " Submit anonymously"),
      form.anonymous && h("p", { className: "anon-note" }, "Your name and student ID will not be recorded."),

      !form.anonymous && h("div", { className: "spider-field" },
        h("label", { className: "spider-label", htmlFor: "cf-name" }, "Student name"),
        h("input", { id: "cf-name", className: "spider-input", name: "name", value: form.name, onChange: handleChange, autoComplete: "name" }),
        errors.name && h("p", { className: "spider-error" }, errors.name)),

      !form.anonymous && h("div", { className: "spider-field" },
        h("label", { className: "spider-label", htmlFor: "cf-id" }, "Student ID"),
        h("input", { id: "cf-id", className: "spider-input", name: "studentId", type: "text", inputMode: "numeric", value: form.studentId, onChange: handleChange, placeholder: "8 digits" }),
        h("p", { className: "spider-hint" }, "8 digits"),
        errors.studentId && h("p", { className: "spider-error" }, errors.studentId)),

      h("fieldset", { className: "spider-fieldset", "aria-describedby": errors.rating ? "cf-rating-error" : undefined },
        h("legend", { className: "spider-legend" }, "Rating"),
        RATINGS.map(function (r) {
          var n = r.value;
          return h("label", { key: n, className: "spider-choice spider-rating" },
            h("input", {
              type: "radio", name: "rating", value: n,
              checked: form.rating === String(n), onChange: handleChange,
              "aria-label": n + (n === 1 ? " star" : " stars") + " \u2014 " + r.label
            }),
            h("span", { className: "spider-stars", "aria-hidden": "true" }, "\u2b50".repeat(n)),
            h("span", { className: "spider-rating-label" }, r.label));
        }),
        errors.rating && h("p", { id: "cf-rating-error", className: "spider-error" }, errors.rating)),

      h("fieldset", { className: "spider-fieldset" },
        h("legend", { className: "spider-legend" }, "Topics covered well (optional)"),
        TOPICS.map(function (topic) {
          return h("label", { key: topic, className: "spider-choice" },
            h("input", { type: "checkbox", name: "topics", value: topic, checked: form.topics.indexOf(topic) !== -1, onChange: handleChange }),
            " " + topic);
        })),

      h("div", { className: "spider-field" },
        h("label", { className: "spider-label", htmlFor: "cf-comments" }, "Comments"),
        h("textarea", { id: "cf-comments", className: "spider-input", name: "comments", value: form.comments, onChange: handleChange, rows: 3, maxLength: MAX }),
        h("p", { className: "spider-hint" }, form.comments.length + " / " + MAX)),

      h("button", { type: "submit", className: "spider-btn", disabled: missing }, "Send feedback"),
      missing && h("p", { className: "spider-hint" }, "Fill in " + (form.anonymous ? "a rating" : "your name, student ID and a rating") + " to send.")
    );
  }

  var root = document.getElementById("course-feedback-root");
  if (root) ReactDOM.createRoot(root).render(h(CourseFeedback));
})();
