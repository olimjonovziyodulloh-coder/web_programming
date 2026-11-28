(function () {
  "use strict";

  if (!window.React || !window.ReactDOM) {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-demo]"),
      function (node) {
        node.innerHTML =
          '<p class="demo-fallback">This demo needs JavaScript. The component code is below.</p>';
      }
    );
    return;
  }

  var h = React.createElement;
  var useState = React.useState;
  var useRef = React.useRef;

  function mount(name, Component) {
    var node = document.querySelector('[data-demo="' + name + '"]');
    if (node) {
      ReactDOM.createRoot(node).render(h(Component));
    }
  }

  /* ------------------------------------------------------------------ */
  /* 01 — Controlled vs uncontrolled                                    */
  /* ------------------------------------------------------------------ */
  function ControlledVsUncontrolled() {
    var textState = useState(""); var text = textState[0]; var setText = textState[1];
    var readState = useState(""); var read = readState[0]; var setRead = readState[1];
    var inputRef = useRef(null);
    return h(
      "div",
      { className: "effect-demo" },
      h("h4", { className: "demo-hint", style: { margin: 0 } }, "1. Controlled: React state IS the value"),
      h("p", { className: "preview" }, "state = \"", h("strong", null, text), "\""),
      h("input", { className: "field-input", value: text, onChange: function (e) { setText(e.target.value); }, placeholder: "type here" }),
      h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "2. Controlled but NO onChange: stuck"),
      h("input", { className: "field-input", value: "I cannot be edited", readOnly: true }),
      h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "3. Uncontrolled: the DOM owns the value"),
      h("input", { className: "field-input", ref: inputRef, defaultValue: "edit me, then press the button" }),
      h("p", { className: "preview" }, "read from the DOM: \"", h("strong", null, read), "\""),
      h("div", { className: "btn-row" },
        h("button", { type: "button", className: "btn", onClick: function () { if (inputRef.current) setRead(inputRef.current.value); } }, "Read from DOM"))
    );
  }

  /* ------------------------------------------------------------------ */
  /* 02 — Controlled input pattern (SearchBar)                          */
  /* ------------------------------------------------------------------ */
  function SearchBar() {
    var queryState = useState(""); var query = queryState[0]; var setQuery = queryState[1];
    return h(
      "div",
      { className: "effect-demo" },
      h("input", { className: "field-input", type: "text", value: query, onChange: function (e) { setQuery(e.target.value); }, placeholder: "Search..." }),
      h("p", { className: "preview" }, "Searching for: \"", h("strong", null, query), "\""),
      h("span", { className: "result-count" }, query.length + " / 100 characters"),
      h("div", { className: "btn-row" },
        h("button", { type: "button", className: "btn btn-text", onClick: function () { setQuery(""); } }, "Clear"))
    );
  }

  /* ------------------------------------------------------------------ */
  /* 03 — Select, textarea, checkbox, radio (PreferenceForm)            */
  /* ------------------------------------------------------------------ */
  function PreferenceForm() {
    var countryState = useState("KR"); var country = countryState[0]; var setCountry = countryState[1];
    var bioState = useState(""); var bio = bioState[0]; var setBio = bioState[1];
    var agreeState = useState(false); var agree = agreeState[0]; var setAgree = agreeState[1];
    var planState = useState("free"); var plan = planState[0]; var setPlan = planState[1];
    return h(
      "div",
      { className: "effect-demo" },
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pf-country" }, "Country"),
        h("select", { className: "field-input", id: "pf-country", value: country, onChange: function (e) { setCountry(e.target.value); } },
          h("option", { value: "KR" }, "South Korea"),
          h("option", { value: "UZ" }, "Uzbekistan"),
          h("option", { value: "US" }, "United States"))),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pf-bio" }, "Bio"),
        h("textarea", { className: "field-input", id: "pf-bio", value: bio, onChange: function (e) { setBio(e.target.value); }, rows: 3 })),
      h("label", { className: "todo-check" },
        h("input", { type: "checkbox", checked: agree, onChange: function (e) { setAgree(e.target.checked); } }),
        " I agree to the Terms"),
      h("div", { className: "btn-row" },
        ["free", "pro"].map(function (p) {
          return h("label", { key: p, className: "chip", "aria-pressed": plan === p },
            h("input", { type: "radio", name: "plan", value: p, checked: plan === p, onChange: function (e) { setPlan(e.target.value); }, style: { display: "none" } }),
            p.charAt(0).toUpperCase() + p.slice(1));
        })),
      h("pre", { className: "code-block" }, JSON.stringify({ country: country, bio: bio, agree: agree, plan: plan }, null, 2))
    );
  }

  /* ------------------------------------------------------------------ */
  /* 04 — One handler for all fields (RegistrationForm)                 */
  /* ------------------------------------------------------------------ */
  function RegistrationForm() {
    var formState = useState({ name: "", email: "", password: "", role: "student", subscribe: false });
    var form = formState[0]; var setForm = formState[1];
    function handleChange(e) {
      var t = e.target;
      var name = t.name;
      var value = t.type === "checkbox" ? t.checked : t.value;
      setForm(function (prev) { var n = Object.assign({}, prev); n[name] = value; return n; });
    }
    function handleSubmit(e) { e.preventDefault(); }
    return h(
      "form",
      { onSubmit: handleSubmit, className: "effect-demo" },
      h("input", { className: "field-input", name: "name", value: form.name, onChange: handleChange, placeholder: "Name" }),
      h("input", { className: "field-input", name: "email", value: form.email, onChange: handleChange, type: "email", placeholder: "Email" }),
      h("input", { className: "field-input", name: "password", value: form.password, onChange: handleChange, type: "password", placeholder: "Password" }),
      h("select", { className: "field-input", name: "role", value: form.role, onChange: handleChange },
        h("option", { value: "student" }, "Student"),
        h("option", { value: "ta" }, "Teaching Assistant")),
      h("label", { className: "todo-check" },
        h("input", { type: "checkbox", name: "subscribe", checked: form.subscribe, onChange: handleChange }),
        " Subscribe to newsletter"),
      h("button", { className: "btn btn-primary", type: "submit" }, "Register"),
      h("pre", { className: "code-block" }, JSON.stringify(form, null, 2))
    );
  }

  /* ------------------------------------------------------------------ */
  /* 05 — Form submission + status (LoginForm)                          */
  /* ------------------------------------------------------------------ */
  function LoginForm() {
    var emailState = useState(""); var email = emailState[0]; var setEmail = emailState[1];
    var pwState = useState(""); var pw = pwState[0]; var setPw = pwState[1];
    var statusState = useState("idle"); var status = statusState[0]; var setStatus = statusState[1];
    function handleSubmit(e) {
      e.preventDefault();
      setStatus("loading");
      setTimeout(function () {
        if (email === "student@gachon.ac.kr" && pw === "react1234") setStatus("success");
        else setStatus("error");
      }, 800);
    }
    return h(
      "form",
      { onSubmit: handleSubmit, className: "effect-demo" },
      h("p", { className: "demo-hint" }, "Hint (simulated server): student@gachon.ac.kr / react1234"),
      h("input", { className: "field-input", type: "email", value: email, onChange: function (e) { setEmail(e.target.value); }, placeholder: "Email" }),
      h("input", { className: "field-input", type: "password", value: pw, onChange: function (e) { setPw(e.target.value); }, placeholder: "Password" }),
      h("button", { className: "btn btn-primary", type: "submit", disabled: status === "loading" },
        status === "loading" ? "Logging in..." : "Log In"),
      status === "error" && h("p", { className: "status-line status-line--error" }, "Login failed. Check your credentials."),
      status === "success" && h("p", { className: "status-line" }, "Welcome back!"),
      h("p", { className: "demo-hint" }, "status = " + status)
    );
  }

  /* ------------------------------------------------------------------ */
  /* 06 — Client-side validation (RegisterValidation)                   */
  /* ------------------------------------------------------------------ */
  function RegisterValidation() {
    var formState = useState({ name: "", email: "", password: "" });
    var form = formState[0]; var setForm = formState[1];
    var errorsState = useState({}); var errors = errorsState[0]; var setErrors = errorsState[1];
    var doneState = useState(false); var done = doneState[0]; var setDone = doneState[1];
    function handleChange(e) {
      var t = e.target;
      setForm(function (p) { var n = Object.assign({}, p); n[t.name] = t.value; return n; });
      setErrors(function (p) { var n = Object.assign({}, p); n[t.name] = ""; return n; });
    }
    function validate() {
      var e = {};
      if (!form.name.trim()) e.name = "Name is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
      if (form.password.length < 8) e.password = "Password must be at least 8 characters";
      return e;
    }
    function handleSubmit(e) {
      e.preventDefault();
      var errs = validate();
      if (Object.keys(errs).length > 0) { setErrors(errs); return; }
      setErrors({}); setDone(true);
    }
    if (done) return h("p", { className: "status-line" }, "Registered: " + form.name + " (" + form.email + ")");
    return h(
      "form",
      { onSubmit: handleSubmit, className: "effect-demo", noValidate: true },
      h("div", { className: "field-stack" },
        h("input", { className: "field-input", name: "name", value: form.name, onChange: handleChange, placeholder: "Name" }),
        errors.name && h("span", { className: "status-line status-line--error" }, " " + errors.name)),
      h("div", { className: "field-stack" },
        h("input", { className: "field-input", name: "email", value: form.email, onChange: handleChange, type: "email", placeholder: "Email" }),
        errors.email && h("span", { className: "status-line status-line--error" }, " " + errors.email)),
      h("div", { className: "field-stack" },
        h("input", { className: "field-input", name: "password", value: form.password, onChange: handleChange, type: "password", placeholder: "Password" }),
        errors.password && h("span", { className: "status-line status-line--error" }, " " + errors.password)),
      h("button", { className: "btn btn-primary", type: "submit" }, "Register")
    );
  }

  /* ------------------------------------------------------------------ */
  /* 07 — useRef: focus and file inputs                                 */
  /* ------------------------------------------------------------------ */
  function FocusAndFile() {
    var inputRef = useRef(null);
    var fileRef = useRef(null);
    var infoState = useState("no file chosen"); var info = infoState[0]; var setInfo = infoState[1];
    function handleFocus() { if (inputRef.current) { inputRef.current.focus(); inputRef.current.select(); } }
    function handleUpload() { var f = fileRef.current && fileRef.current.files[0]; if (f) setInfo(f.name + " (" + f.size + " bytes, " + f.type + ")"); }
    return h(
      "div",
      { className: "effect-demo" },
      h("input", { className: "field-input", ref: inputRef, type: "text", defaultValue: "select me" }),
      h("div", { className: "btn-row" }, h("button", { type: "button", className: "btn", onClick: handleFocus }, "Focus Search")),
      h("input", { type: "file", ref: fileRef, onChange: handleUpload }),
      h("p", { className: "demo-hint" }, info)
    );
  }

  /* ------------------------------------------------------------------ */
  /* Homework — Student Profile Editor                                   */
  /* ------------------------------------------------------------------ */
  function ProfileEditor() {
    var MAJORS = ["Computer Engineering", "Software Engineering", "Data Science", "Electrical Engineering"];
    var formState = useState({ name: "", studentId: "", major: MAJORS[0], year: "1", bio: "", skills: [] });
    var form = formState[0]; var setForm = formState[1];
    var photoUrlState = useState(""); var photoUrl = photoUrlState[0]; var setPhotoUrl = photoUrlState[1];
    var errorsState = useState({}); var errors = errorsState[0]; var setErrors = errorsState[1];
    var previewState = useState(false); var preview = previewState[0]; var setPreview = previewState[1];
    var skillInputState = useState(""); var skillInput = skillInputState[0]; var setSkillInput = skillInputState[1];

    function handleChange(e) {
      var t = e.target; var name = t.name; var value = t.type === "checkbox" ? t.checked : t.value;
      setForm(function (p) { var n = Object.assign({}, p); n[name] = value; return n; });
    }
    function handlePhoto(e) {
      var f = e.target.files[0];
      if (!f) return;
      setPhotoUrl(URL.createObjectURL(f));
    }
    function addSkill(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        var v = skillInput.trim();
        if (v && form.skills.indexOf(v) === -1) {
          setForm(function (p) { var n = Object.assign({}, p); n.skills = n.skills.concat([v]); return n; });
        }
        setSkillInput("");
      }
    }
    function removeSkill(s) {
      setForm(function (p) { var n = Object.assign({}, p); n.skills = n.skills.filter(function (x) { return x !== s; }); return n; });
    }
    function validate() {
      var e = {};
      if (!form.name.trim()) e.name = "Name is required";
      if (!/^\d{10}$/.test(form.studentId)) e.studentId = "Student ID must be exactly 10 digits";
      if (!form.bio.trim()) e.bio = "Bio is required";
      if (form.bio.length > 200) e.bio = "Bio must be under 200 characters";
      return e;
    }
    function handleSubmit(e) {
      e.preventDefault();
      var errs = validate();
      if (Object.keys(errs).length > 0) { setErrors(errs); return; }
      setErrors({}); setPreview(true);
    }

    var remaining = 200 - form.bio.length;

    if (preview) {
      return h(
        "div",
        { className: "effect-demo" },
        h("div", { className: "profile-card" },
          h("div", { className: "profile-head" },
            photoUrl && h("img", { className: "profile-avatar", src: photoUrl, alt: "Photo of " + form.name }),
            h("div", null,
              h("p", { className: "profile-name" }, form.name),
              h("p", { className: "profile-login" }, "ID " + form.studentId + " \u00b7 Year " + form.year),
              h("p", { className: "profile-bio" }, form.major))),
          h("p", { className: "profile-bio" }, form.bio),
          form.skills.length > 0 && h("div", { className: "chip-row" },
            form.skills.map(function (s) { return h("span", { key: s, className: "chip" }, s); })),
          h("p", { className: "demo-hint" }, "Bio: " + form.bio.length + " / 200"),
          h("button", { type: "button", className: "btn", onClick: function () { setPreview(false); } }, "Edit again"))
      );
    }

    return h(
      "form",
      { onSubmit: handleSubmit, className: "effect-demo" },
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-name" }, "Name"),
        h("input", { className: "field-input", id: "pe-name", name: "name", value: form.name, onChange: handleChange, placeholder: "Full name" }),
        errors.name && h("span", { className: "status-line status-line--error" }, errors.name)),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-id" }, "Student ID (10 digits)"),
        h("input", { className: "field-input", id: "pe-id", name: "studentId", value: form.studentId, onChange: handleChange, placeholder: "2025375570", maxLength: 10 }),
        errors.studentId && h("span", { className: "status-line status-line--error" }, errors.studentId)),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-major" }, "Major"),
        h("select", { className: "field-input", id: "pe-major", name: "major", value: form.major, onChange: handleChange },
          MAJORS.map(function (m) { return h("option", { key: m, value: m }, m); }))),
      h("div", { className: "field-stack" },
        h("span", { className: "field-label" }, "Year"),
        h("div", { className: "btn-row" },
          ["1", "2", "3", "4"].map(function (y) {
            return h("label", { key: y, className: "chip", "aria-pressed": form.year === y },
              h("input", { type: "radio", name: "year", value: y, checked: form.year === y, onChange: handleChange, style: { display: "none" } }),
              "Year " + y);
          }))),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-bio" }, "Bio"),
        h("textarea", { className: "field-input", id: "pe-bio", name: "bio", value: form.bio, onChange: handleChange, rows: 4, placeholder: "Short bio" }),
        h("p", { className: "result-count", style: { color: remaining < 20 ? "var(--crimson)" : "var(--muted)" } }, form.bio.length + " / 200" + (remaining < 20 ? " \u2014 " + remaining + " left" : "")),
        errors.bio && h("span", { className: "status-line status-line--error" }, errors.bio)),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-photo" }, "Photo"),
        h("input", { type: "file", id: "pe-photo", accept: "image/*", onChange: handlePhoto }),
        photoUrl && h("img", { src: photoUrl, alt: "Preview", style: { width: "96px", height: "96px", objectFit: "cover", marginTop: "8px", border: "1px solid var(--line)" } })),
      h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "pe-skill" }, "Skills (Enter to add)"),
        h("input", { className: "field-input", id: "pe-skill", value: skillInput, onChange: function (e) { setSkillInput(e.target.value); }, onKeyDown: addSkill, placeholder: "e.g. React" }),
        form.skills.length > 0 && h("div", { className: "chip-row" },
          form.skills.map(function (s) {
            return h("span", { key: s, className: "chip" }, s,
              h("button", { type: "button", className: "remove-btn", onClick: function () { removeSkill(s); }, "aria-label": "Remove " + s }, "\u00d7"));
          }))),
      h("button", { className: "btn btn-primary", type: "submit" }, "Save profile")
    );
  }

  /* ------------------------------------------------------------------ */
  /* Code Challenge — Multi-Step Registration                            */
  /* ------------------------------------------------------------------ */
  function MultiStepRegistration() {
    var stepState = useState(1); var step = stepState[0]; var setStep = stepState[1];
    var doneState = useState(false); var done = doneState[0]; var setDone = doneState[1];
    var touchedState = useState({}); var touched = touchedState[0]; var setTouched = touchedState[1];
    var formState = useState({ name: "", email: "", username: "", password: "", confirm: "", role: "student", subscribe: false });
    var form = formState[0]; var setForm = formState[1];

    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function validateStep(s, f) {
      var e = {};
      if (s === 1) {
        if (f.name.trim().length < 2) e.name = "At least 2 characters";
        if (!emailRe.test(f.email)) e.email = "Enter a valid email address";
      }
      if (s === 2) {
        if (f.username.trim().length < 3) e.username = "At least 3 characters";
        if (/\s/.test(f.username)) e.username = "No spaces allowed";
        if (f.password.length < 8) e.password = "At least 8 characters";
        if (f.confirm !== f.password) e.confirm = "Must match password";
      }
      return e;
    }
    var errors = validateStep(step, form);
    var valid = Object.keys(errors).length === 0;

    function handleChange(e) {
      var t = e.target; var name = t.name; var value = t.type === "checkbox" ? t.checked : t.value;
      setForm(function (prev) { var n = Object.assign({}, prev); n[name] = value; return n; });
    }
    function handleBlur(e) {
      setTouched(function (t) { var n = Object.assign({}, t); n[e.target.name] = true; return n; });
    }
    function shown(name) { return touched[name] ? errors[name] : undefined; }
    function next() { if (valid) setStep(function (s) { return s + 1; }); }
    function prev() { setStep(function (s) { return s - 1; }); }
    function submit(e) {
      e.preventDefault();
      var rest = Object.assign({}, form); delete rest.confirm;
      console.log(rest);
      setDone(true);
    }

    if (done) {
      return h("div", { className: "effect-demo" },
        h("p", { className: "status-line" }, "Submitted! Check the console for the form object."),
        h("button", { type: "button", className: "btn", onClick: function () {
          setDone(false); setStep(1);
          setForm({ name: "", email: "", username: "", password: "", confirm: "", role: "student", subscribe: false });
          setTouched({});
        } }, "Start over"));
    }

    var field = function (name, label, type) {
      return h("div", { className: "field-stack" },
        h("label", { className: "field-label", htmlFor: "ms-" + name }, label),
        h("input", { className: "field-input", id: "ms-" + name, name: name, type: type || "text", value: form[name],
          onChange: handleChange, onBlur: handleBlur, "aria-invalid": !!shown(name) }),
        shown(name) && h("span", { className: "status-line status-line--error" }, shown(name)));
    };

    return h(
      "div",
      { className: "effect-demo" },
      h("p", null, h("strong", null, "Step " + step + " of 3")),
      h("progress", { value: step, max: 3, style: { width: "100%", accentColor: "var(--gold)" } }),
      step === 1 && h("div", null,
        field("name", "Name", "text"),
        field("email", "Email", "email")),
      step === 2 && h("div", null,
        field("username", "Username", "text"),
        field("password", "Password", "password"),
        field("confirm", "Confirm password", "password")),
      step === 3 && h("div", null,
        h("p", { className: "field-label" }, "Role"),
        h("div", { className: "btn-row" },
          ["student", "ta", "instructor"].map(function (r) {
            return h("label", { key: r, className: "chip", "aria-pressed": form.role === r },
              h("input", { type: "radio", name: "role", value: r, checked: form.role === r, onChange: handleChange, style: { display: "none" } }),
              r);
          })),
        h("label", { className: "todo-check" },
          h("input", { type: "checkbox", name: "subscribe", checked: form.subscribe, onChange: handleChange }),
          " Subscribe to newsletter"),
        h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "Review"),
        h("ul", { className: "check-list" },
          h("li", null, "Name: " + form.name),
          h("li", null, "Email: " + form.email),
          h("li", null, "Username: " + form.username),
          h("li", null, "Password: " + "*".repeat(form.password.length)),
          h("li", null, "Role: " + form.role),
          h("li", null, "Newsletter: " + (form.subscribe ? "yes" : "no")))),
      h("div", { className: "btn-row" },
        step > 1 && h("button", { type: "button", className: "btn", onClick: prev }, "Previous"),
        step < 3 && h("button", { type: "button", className: "btn btn-primary", disabled: !valid, onClick: next }, "Next"),
        step === 3 && h("button", { type: "button", className: "btn btn-primary", onClick: submit }, "Submit"))
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E1 — Live character counter (BioField)                 */
  /* ------------------------------------------------------------------ */
  function BioField() {
    var bioState = useState(""); var bio = bioState[0]; var setBio = bioState[1];
    var MAX = 200;
    return h(
      "div",
      { className: "effect-demo" },
      h("textarea", { className: "field-input", value: bio, onChange: function (e) { setBio(e.target.value.slice(0, MAX)); }, rows: 4, placeholder: "Your bio", disabled: bio.length >= MAX }),
      h("p", { className: "result-count", style: { color: MAX - bio.length < 20 ? "var(--crimson)" : "var(--muted)" } }, bio.length + " / " + MAX)
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E2 — Contact form with validation                      */
  /* ------------------------------------------------------------------ */
  function ContactForm() {
    var formState = useState({ name: "", email: "", message: "" });
    var form = formState[0]; var setForm = formState[1];
    var errorsState = useState({}); var errors = errorsState[0]; var setErrors = errorsState[1];
    var submittedState = useState(false); var submitted = submittedState[0]; var setSubmitted = submittedState[1];
    function handleChange(e) {
      var t = e.target;
      setForm(function (p) { var n = Object.assign({}, p); n[t.name] = t.value; return n; });
      setErrors(function (p) { var n = Object.assign({}, p); n[t.name] = ""; return n; });
    }
    function handleSubmit(e) {
      e.preventDefault();
      var errs = {};
      if (!form.name.trim()) errs.name = "Name is required";
      if (!form.email.trim()) errs.email = "Email is required";
      if (!form.message.trim()) errs.message = "Message is required";
      if (Object.keys(errs).length) { setErrors(errs); return; }
      setSubmitted(true);
    }
    if (submitted) return h("p", { className: "status-line" }, "Thank you, " + form.name + "! We'll be in touch.");
    return h(
      "form",
      { onSubmit: handleSubmit, className: "effect-demo" },
      ["name", "email", "message"].map(function (field) {
        return h("div", { key: field, className: "field-stack" },
          field === "message"
            ? h("textarea", { className: "field-input", name: field, value: form[field], onChange: handleChange, rows: 4, placeholder: field })
            : h("input", { className: "field-input", name: field, value: form[field], onChange: handleChange, placeholder: field, type: field === "email" ? "email" : "text" }),
          errors[field] && h("p", { className: "status-line status-line--error" }, errors[field]));
      }),
      h("button", { className: "btn btn-primary", type: "submit" }, "Send")
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E3 — Skills checklist with counter                     */
  /* ------------------------------------------------------------------ */
  function SkillPicker() {
    var SKILLS = ["HTML", "CSS", "JavaScript", "React", "Node.js", "Python"];
    var selState = useState([]); var selected = selState[0]; var setSelected = selState[1];
    function toggle(skill, checked) {
      setSelected(function (prev) { return checked ? prev.concat([skill]) : prev.filter(function (s) { return s !== skill; }); });
    }
    return h(
      "div",
      { className: "effect-demo" },
      h("p", null, "Selected: " + selected.length + " / 3"),
      selected.length > 3 && h("p", { className: "status-line status-line--error" }, "Please select at most 3 skills."),
      SKILLS.map(function (skill) {
        return h("label", { key: skill, className: "todo-check" },
          h("input", { type: "checkbox", checked: selected.indexOf(skill) !== -1, onChange: function (e) { toggle(skill, e.target.checked); } }),
          " " + skill);
      })
    );
  }

  /* ------------------------------------------------------------------ */
  /* Accessibility in forms                                             */
  /* ------------------------------------------------------------------ */
  function AccessibleForm() {
    var emailState = useState(""); var email = emailState[0]; var setEmail = emailState[1];
    var touchedState = useState(false); var touched = touchedState[0]; var setTouched = touchedState[1];
    var error = touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "Enter a valid email address" : "";
    function submit(e) { e.preventDefault(); setTouched(true); }
    return h(
      "form",
      { noValidate: true, onSubmit: submit, className: "effect-demo" },
      h("label", { htmlFor: "acc-email" }, "Email ", h("span", { "aria-hidden": "true" }, "(required)")),
      h("br"),
      h("input", { id: "acc-email", type: "email", value: email, onChange: function (e) { setEmail(e.target.value); }, onBlur: function () { setTouched(true); }, "aria-required": "true", "aria-invalid": !!error, "aria-describedby": error ? "acc-email-error" : undefined }),
      error && h("p", { id: "acc-email-error", className: "status-line status-line--error" }, error),
      h("p", null, h("button", { className: "btn btn-primary", type: "submit" }, "Submit")),
      h("p", { className: "demo-hint" }, "Test it: click the label, then tab through using only the keyboard.")
    );
  }

  /* ------------------------------------------------------------------ */
  /* Common mistakes                                                    */
  /* ------------------------------------------------------------------ */
  function CommonMistakes() {
    var formState = useState({ name: "" }); var form = formState[0]; var setForm = formState[1];
    var fixedState = useState({ name: "" }); var fixed = fixedState[0]; var setFixed = fixedState[1];
    var loadingState = useState(false); var loading = loadingState[0]; var setLoading = loadingState[1];
    var countState = useState(0); var count = countState[0]; var setCount = countState[1];
    var vState = useState(""); var v = vState[0]; var setV = vState[1];
    var touched4State = useState(false); var touched4 = touched4State[0]; var setTouched4 = touched4State[1];
    var err4 = touched4 && v.trim() === "" ? "Required" : "";
    function submitSlow(e) { e.preventDefault(); setCount(function (c) { return c + 1; }); setLoading(true); setTimeout(function () { setLoading(false); }, 1500); }
    return h(
      "div",
      { className: "effect-demo" },
      h("h4", { className: "demo-hint", style: { margin: 0 } }, "1. Mutating state (bug) vs fixed"),
      h("input", { className: "field-input", value: form.name, onChange: function (e) { form.name = e.target.value; setForm(form); }, placeholder: "mutating: looks stuck" }),
      h("input", { className: "field-input", value: fixed.name, onChange: function (e) { setFixed(function (p) { var n = Object.assign({}, p); n.name = e.target.value; return n; }); }, placeholder: "fixed: works" }),
      h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "2. No disabled state (double submit)"),
      h("form", { onSubmit: submitSlow },
        h("button", { className: "btn btn-primary", type: "submit", disabled: loading }, loading ? "Submitting..." : "Submit"),
        h("span", { className: "demo-hint" }, " requests sent: " + count)),
      h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "3. Label link"),
      h("p", null, h("label", null, "Name (not linked): "), h("input", { id: "nolink" })),
      h("p", null, h("label", { htmlFor: "linked" }, "Name (linked): "), h("input", { id: "linked" })),
      h("small", { className: "demo-hint" }, "Click each label: only the linked one focuses its input."),
      h("h4", { className: "demo-hint", style: { margin: "8px 0 0" } }, "4. Validate on blur"),
      h("input", { className: "field-input", value: v, onChange: function (e) { setV(e.target.value); }, onBlur: function () { setTouched4(true); }, placeholder: "type then blur" }),
      err4 && h("span", { className: "status-line status-line--error" }, " " + err4)
    );
  }

  /* ------------------------------------------------------------------ */
  /* Quizzes — 8 questions                                              */
  /* ------------------------------------------------------------------ */
  var formQuizzes = [
    { q: "Which of these inputs is a controlled component?", o: ["<input defaultValue=\"Kim\" />", "<input ref={inputRef} />", "<input value={name} onChange={e => setName(e.target.value)} />", "<input onChange={e => setName(e.target.value)} />", "<input type=\"file\" />"], a: 2, r: "value + onChange makes state the single source of truth." },
    { q: "Which attribute holds the on/off state of a controlled checkbox?", o: ["value={agree}", "selected={agree}", "defaultValue={agree}", "onClick={agree}", "checked={agree}"], a: 4, r: "Checkboxes and radios use checked (a boolean); read e.target.checked." },
    { q: "In setForm(prev => ({ ...prev, [name]: value })), what does [name] do?", o: ["Creates an array", "Uses the variable's value as the property key", "Copies only the 'name' property", "Marks the field required", "Deletes the property"], a: 1, r: "Computed property key: if name is \"email\", the object gets key email." },
    { q: "What happens if an onSubmit handler does NOT call e.preventDefault()?", o: ["React cancels automatically", "The handler is skipped", "React saves to localStorage", "The browser reloads the page and state is lost", "Only the first field is submitted"], a: 3, r: "The default action of a submitted form is a navigation request that reloads the page." },
    { q: "In the validate() pattern, how does handleSubmit know the form is valid?", o: ["The returned errors object has no keys", "validate() returns true", "alert() was never called", "aria-invalid is set", "The form state is null"], a: 0, r: "validate() collects one entry per problem; an empty object means no problems." },
    { q: "Which task REQUIRES reading the DOM through a ref instead of controlled state?", o: ["Showing validation feedback as you type", "Converting typed text to uppercase live", "Reading the file chosen in <input type=\"file\">", "Pre-filling a field with saved data", "Disabling Submit until fields are valid"], a: 2, r: "A file input's value is read-only for security, so it cannot be controlled." },
    { q: "Which attribute links an error message to its input so screen readers announce it?", o: ["htmlFor", "aria-required", "aria-label", "tabIndex", "aria-describedby=\"email-error\""], a: 4, r: "aria-describedby points at the element that describes the input." },
    { q: "A controlled input looks stuck: typing does nothing. The handler is form.name = e.target.value; setForm(form). Why?", o: ["setForm is asynchronous", "The state object is the same reference, so React sees no change", "Controlled inputs cannot hold objects", "onChange only fires on blur", "The name attribute is missing"], a: 1, r: "Mutating and re-passing the same object looks unchanged, so React does not re-render." }
  ];

  function FormQuiz() {
    var idxState = useState(0); var idx = idxState[0]; var setIdx = idxState[1];
    var scoreState = useState(0); var score = scoreState[0]; var setScore = scoreState[1];
    var chosenState = useState(null); var chosen = chosenState[0]; var setChosen = chosenState[1];
    var doneState = useState(false); var done = doneState[0]; var setDone = doneState[1];
    var q = formQuizzes[idx];

    function pick(i) {
      if (chosen !== null) return;
      setChosen(i);
      if (i === q.a) setScore(function (n) { return n + 1; });
    }
    function next() {
      if (idx + 1 >= formQuizzes.length) { setDone(true); return; }
      setIdx(function (n) { return n + 1; });
      setChosen(null);
    }
    function restart() { setIdx(0); setScore(0); setChosen(null); setDone(false); }

    if (done) {
      return h("div", { className: "effect-demo" },
        h("p", { className: "quiz-q" }, "Finished. Score: ", h("strong", null, score + " / " + formQuizzes.length)),
        h("div", { className: "btn-row" },
          h("button", { type: "button", className: "btn btn-primary", onClick: restart }, "Try again")));
    }
    return h("div", { className: "effect-demo" },
      h("p", { className: "quiz-q" }, (idx + 1) + ". " + q.q),
      h("ul", { className: "quiz-options" },
        q.o.map(function (opt, i) {
          var cls = "quiz-option";
          if (chosen !== null) {
            if (i === q.a) cls += " quiz-option--correct";
            else if (i === chosen) cls += " quiz-option--wrong";
          }
          return h("li", { key: i },
            h("button", { type: "button", className: cls, disabled: chosen !== null, onClick: function () { pick(i); } }, opt));
        })),
      chosen !== null && h("div", { className: "quiz-feedback" },
        h("p", { className: chosen === q.a ? "quiz-ok" : "quiz-bad" }, chosen === q.a ? "Correct" : "Not quite"),
        h("p", { className: "quiz-reason" }, q.r)),
      chosen !== null && h("div", { className: "btn-row" },
        h("button", { type: "button", className: "btn btn-primary", onClick: next },
          idx + 1 >= formQuizzes.length ? "See score" : "Next question"))
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E1 — BioField (live char counter)                      */
  /* ------------------------------------------------------------------ */
  function BioField() {
    var bioState = useState(""); var bio = bioState[0]; var setBio = bioState[1];
    var MAX = 200;
    return h("div", { className: "effect-demo" },
      h("textarea", { className: "field-input", value: bio, onChange: function (e) { setBio(e.target.value.slice(0, MAX)); }, rows: 4, placeholder: "Your bio", disabled: bio.length >= MAX }),
      h("p", { className: "result-count", style: { color: MAX - bio.length < 20 ? "var(--crimson)" : "var(--muted)" } }, bio.length + " / " + MAX)
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E2 — ContactForm                                       */
  /* ------------------------------------------------------------------ */
  function ContactForm() {
    var formState = useState({ name: "", email: "", message: "" });
    var form = formState[0]; var setForm = formState[1];
    var errorsState = useState({}); var errors = errorsState[0]; var setErrors = errorsState[1];
    var submittedState = useState(false); var submitted = submittedState[0]; var setSubmitted = submittedState[1];
    function handleChange(e) {
      var t = e.target;
      setForm(function (p) { var n = Object.assign({}, p); n[t.name] = t.value; return n; });
      setErrors(function (p) { var n = Object.assign({}, p); n[t.name] = ""; return n; });
    }
    function handleSubmit(e) {
      e.preventDefault();
      var errs = {};
      if (!form.name.trim()) errs.name = "Name is required";
      if (!form.email.trim()) errs.email = "Email is required";
      if (!form.message.trim()) errs.message = "Message is required";
      if (Object.keys(errs).length) { setErrors(errs); return; }
      setSubmitted(true);
    }
    if (submitted) return h("p", { className: "status-line" }, "Thank you, " + form.name + "! We'll be in touch.");
    return h("form", { onSubmit: handleSubmit, className: "effect-demo" },
      ["name", "email", "message"].map(function (field) {
        return h("div", { key: field, className: "field-stack" },
          field === "message"
            ? h("textarea", { className: "field-input", name: field, value: form[field], onChange: handleChange, rows: 4, placeholder: field })
            : h("input", { className: "field-input", name: field, value: form[field], onChange: handleChange, placeholder: field, type: field === "email" ? "email" : "text" }),
          errors[field] && h("p", { className: "status-line status-line--error" }, errors[field]));
      }),
      h("button", { className: "btn btn-primary", type: "submit" }, "Send")
    );
  }

  /* ------------------------------------------------------------------ */
  /* Study Guide E3 — SkillPicker                                       */
  /* ------------------------------------------------------------------ */
  function SkillPicker() {
    var SKILLS = ["HTML", "CSS", "JavaScript", "React", "Node.js", "Python"];
    var selState = useState([]); var selected = selState[0]; var setSelected = selState[1];
    function toggle(skill, checked) {
      setSelected(function (prev) { return checked ? prev.concat([skill]) : prev.filter(function (s) { return s !== skill; }); });
    }
    return h("div", { className: "effect-demo" },
      h("p", null, "Selected: " + selected.length + " / 3"),
      selected.length > 3 && h("p", { className: "status-line status-line--error" }, "Please select at most 3 skills."),
      SKILLS.map(function (skill) {
        return h("label", { key: skill, className: "todo-check" },
          h("input", { type: "checkbox", checked: selected.indexOf(skill) !== -1, onChange: function (e) { toggle(skill, e.target.checked); } }),
          " " + skill);
      })
    );
  }

  mount("controlled-vs-uncontrolled", ControlledVsUncontrolled);
  mount("search-bar", SearchBar);
  mount("preference-form", PreferenceForm);
  mount("registration-form", RegistrationForm);
  mount("login-form", LoginForm);
  mount("register-validation", RegisterValidation);
  mount("focus-and-file", FocusAndFile);
  mount("profile-editor", ProfileEditor);
  mount("multi-step", MultiStepRegistration);
  mount("accessible-form", AccessibleForm);
  mount("common-mistakes", CommonMistakes);
  mount("bio-field", BioField);
  mount("contact-form", ContactForm);
  mount("skill-picker", SkillPicker);
  mount("form-quiz", FormQuiz);
})();
