/*
 * The wiki's page list. The sidebar, breadcrumbs and search are all built
 * from this, so a new page only needs to be added here once.
 * "path" is the page's folder, relative to the site root ("" is the home page).
 */
window.WIKI_NAV = [
  { title: "Home", path: "" },
  { title: "Proposal", path: "proposal/" },
  { title: "Tech Stack", path: "tech-stack/" },
  { title: "Design", path: "design/", children: [
    { title: "Use Cases", path: "design/use-cases/" },
    { title: "Wireframes", path: "design/wireframes/" },
    { title: "Database (ERD)", path: "design/database/" },
    { title: "Activity Diagram", path: "design/activity-diagram/" },
    { title: "Class Diagram", path: "design/class-diagram/" },
    { title: "Heuristic Evaluation", path: "design/heuristic-evaluation/" }
  ]},
  { title: "Schedule", path: "schedule/" },
  { title: "Status Reports", path: "status-reports/", children: [
    { title: "Week 2", path: "status-reports/week-2/" },
    { title: "Week 3", path: "status-reports/week-3/" },
    { title: "Week 4", path: "status-reports/week-4/" },
    { title: "Week 5", path: "status-reports/week-5/" },
    { title: "Week 6", path: "status-reports/week-6/" },
    { title: "Week 7", path: "status-reports/week-7/" },
    { title: "Week 8", path: "status-reports/week-8/" },
    { title: "Week 9", path: "status-reports/week-9/" }
  ]},
  { title: "Presentations", path: "presentations/", children: [
    { title: "Midterm", path: "presentations/midterm/" },
    { title: "Final", path: "presentations/final/" }
  ]},
  { title: "Source Documents", path: "documents/" }
];
