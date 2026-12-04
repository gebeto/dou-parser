const fs = require("fs");
const path = require("path");
const { loadTags, rankJobs, TAGS_FILE } = require("./rank");

const DIST = path.join(__dirname, "..", "dist");
const JOBS = path.join(__dirname, "..", "jobs.json");

if (!fs.existsSync(JOBS)) {
  console.error("jobs.json not found, run `npm run parse` first");
  process.exit(1);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);
fs.copyFileSync(path.join(__dirname, "ui.html"), path.join(DIST, "index.html"));

const STACKS = path.join(__dirname, "..", "stack_filters.json");
if (fs.existsSync(STACKS)) {
  fs.copyFileSync(STACKS, path.join(DIST, "stack_filters.json"));
} else {
  console.warn("stack_filters.json not found, stack filter disabled");
}

let jobs = JSON.parse(fs.readFileSync(JOBS, "utf8"));
if (fs.existsSync(TAGS_FILE)) {
  jobs = rankJobs(jobs, loadTags());
  console.log(`ranked ${jobs.length} jobs by cv_tags.json`);
} else {
  console.warn("cv_tags.json not found, jobs left unranked");
}
fs.writeFileSync(path.join(DIST, "jobs.json"), JSON.stringify(jobs), "utf8");

console.log(`built ${path.relative(__dirname, DIST)}/`);
