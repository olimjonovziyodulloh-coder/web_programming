/* All portfolio content lives here — no project text is hardcoded in JSX. */
window.PORTFOLIO_DATA = {
  profile: {
    name: "Olimjonov Ziyodulloh",
    id: "202537557",
    course: "Web Programming · K0126_002",
    role: "Front-end student at Gachon University",
    photo: "../../portfolio/assets/profile.jpg",
    bio:
      "I build small, honest web apps and then keep fixing them. Most of what I know " +
      "comes from breaking a page, reading the console, and rebuilding it smaller. " +
      "This site is the React Router version of my portfolio: one layout, five routes, " +
      "and no page reloads.",
    education: [
      { year: "2025 — now", place: "Gachon University", detail: "Computer Engineering, K0126_002" },
      { year: "2024 — 2025", place: "Self-study", detail: "HTML, CSS, JavaScript, then React" }
    ],
    skills: [
      { name: "HTML & CSS", level: "Layout, flexbox, grid, responsive" },
      { name: "JavaScript", level: "DOM, events, fetch, modules" },
      { name: "React", level: "State, effects, forms, router" },
      { name: "Git & GitHub", level: "Branches, commits, Pages deploys" }
    ],
    contact: {
      email: "olimjonov.ziyodulloh@example.com",
      github: "https://github.com/olimjonovziyodulloh-coder"
    }
  },

  stats: [
    { label: "Projects built", value: "12", note: "course work + side pages" },
    { label: "Technologies", value: "9", note: "HTML, CSS, JS, React, Git…" },
    { label: "Weeks coding", value: "13", note: "since the first lab" }
  ],

  projects: [
    {
      id: "mebel",
      title: "MEBEL — furniture store",
      tech: ["React", "CSS", "Git"],
      year: "2026",
      group: true,
      summary:
        "A group project: a furniture catalogue with a cart, built by four people over two weeks.",
      detail:
        "MEBEL started as a wireframe on paper and ended as a working store page. I owned the " +
        "product grid and the cart state, and reviewed every merge before it reached main. " +
        "The hard part was not the layout — it was agreeing on one data shape so the cart, the " +
        "filter and the detail view all read the same array.",
      highlights: [
        "One product array shared by the grid, the filter and the cart",
        "Cart totals derived from state instead of stored twice",
        "Deployed from the group repo to GitHub Pages"
      ],
      links: [
        { label: "Live store", href: "../../group-project/mebel.html" },
        { label: "Explainer", href: "../../group-project/" }
      ]
    },
    {
      id: "archive",
      title: "Course archive",
      tech: ["HTML", "CSS", "JavaScript"],
      year: "2026",
      group: false,
      summary:
        "This site: thirteen weeks of exercises, one theme, and a page for every task.",
      detail:
        "Every week adds a page, and every page reuses the same CSS variables and SVG motifs. " +
        "Keeping one palette across thirteen weeks is a constraint I did not expect to like: " +
        "it makes a new page a twenty-minute job instead of an afternoon.",
      highlights: [
        "One theme file copied forward instead of restyled per week",
        "Accessibility checked on each page: labels, focus rings, reduced motion",
        "Every interactive demo mounts from a single app.js"
      ],
      links: [{ label: "Course home", href: "../../index.html" }]
    },
    {
      id: "weather",
      title: "Weather dashboard",
      tech: ["React", "useEffect", "fetch"],
      year: "2026",
      group: false,
      summary:
        "A useEffect exercise: fetch a forecast, show loading and error states, clean up the request.",
      detail:
        "The first version forgot the cleanup function, so a slow request could land after the " +
        "user had already searched again. Adding an abort flag in the effect cleanup fixed it, " +
        "and the loading state stopped flickering.",
      highlights: [
        "Loading, error and empty states handled separately",
        "Effect cleanup cancels stale requests",
        "City search debounced to one request per pause"
      ],
      links: [{ label: "Week 12.2 page", href: "../../week12.2/task1.html" }]
    },
    {
      id: "feedback",
      title: "Course feedback form",
      tech: ["React", "Forms", "Validation"],
      year: "2026",
      group: false,
      summary:
        "The video-lecture challenge: a feedback form with stars, topics, a live counter and an anonymous mode.",
      detail:
        "The interesting part was the anonymous toggle: switching it has to hide the name and ID " +
        "fields, drop them from validation, and still thank the student — without losing the " +
        "comments they already typed.",
      highlights: [
        "One change handler for text, radio and checkbox fields",
        "Validation runs on submit, errors clear as you type",
        "Anonymous mode keeps the comment, drops the identity"
      ],
      links: [{ label: "Live form", href: "../../week13/course-feedback.html" }]
    }
  ]
};
