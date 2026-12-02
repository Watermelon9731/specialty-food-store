// Usage: node scripts/sanity-draft.mjs content/en-blog/<slug>.json [--send]
// Default is a dry run: prints the mutation. --send does createOrReplace of drafts.<_id>.
import fs from "node:fs";
try { process.loadEnvFile(".env"); } catch {}
const [file, ...flags] = process.argv.slice(2);
if (!file) { console.error("usage: node scripts/sanity-draft.mjs <post.json> [--send]"); process.exit(1); }
const doc = JSON.parse(fs.readFileSync(file, "utf8"));
doc._id = `drafts.${doc._id.replace(/^drafts\./, "")}`;
const mutation = { mutations: [{ createOrReplace: doc }] };
if (!flags.includes("--send")) {
  console.log(`DRY RUN (add --send to write): createOrReplace ${doc._id}`);
  console.log(JSON.stringify(mutation, null, 2));
  process.exit(0);
}
const { NEXT_PUBLIC_SANITY_PROJECT_ID: project, NEXT_PUBLIC_SANITY_DATASET: dataset, SANITY_WRITE_TOKEN: token } = process.env;
if (!project || !dataset || !token) { console.error("Missing Sanity env vars"); process.exit(1); }
const res = await fetch(`https://${project}.api.sanity.io/v2024-03-11/data/mutate/${dataset}`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify(mutation),
});
const out = await res.json();
if (!res.ok) { console.error(res.status, JSON.stringify(out)); process.exit(1); }
console.log("OK", JSON.stringify(out.results));
