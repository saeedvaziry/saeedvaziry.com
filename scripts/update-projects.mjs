import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

// Optional maintainer task. The website itself never needs GitHub credentials.
const file = new URL("../src/data/project-activity.json", import.meta.url);
const { repositories } = JSON.parse(await readFile(file, "utf8"));
const asOf = new Date().toISOString().slice(0, 10);
const windowDays = 90;
const since = new Date(
  Date.parse(asOf) - (windowDays - 1) * 86400000
).toISOString();
function github(...args) {
  return JSON.parse(execFileSync("gh", ["api", ...args], { encoding: "utf8" }));
}
const author = github("users/saeedvaziry").node_id;
const query = `query($owner:String!,$name:String!,$author:ID!,$since:GitTimestamp!,$endCursor:String){
 repository(owner:$owner,name:$name){
   isPrivate isArchived createdAt stargazerCount
   defaultBranchRef {target {...on Commit{
     latest:history(first:1,author:{id:$author}){nodes{committedDate}}
     recent:history(first:100,after:$endCursor,since:$since,author:{id:$author}){
       nodes{committedDate}
       pageInfo{hasNextPage endCursor}
     }
   }}}
 }
}`;

for (const key of Object.keys(repositories)) {
  const [owner, name] = key.split("/");
  const pages = github(
    "graphql",
    "--paginate",
    "--slurp",
    "-f",
    "query=" + query,
    "-f",
    "owner=" + owner,
    "-f",
    "name=" + name,
    "-f",
    "author=" + author,
    "-f",
    "since=" + since
  );
  const repo = pages[0].data.repository;
  if (repo.isPrivate || !repo.defaultBranchRef)
    throw new Error(
      "Check repository visibility and default branch for " + key
    );
  const days = new Set(
    pages.flatMap(page =>
      page.data.repository.defaultBranchRef.target.recent.nodes.map(node =>
        node.committedDate.slice(0, 10)
      )
    )
  );
  repositories[key] = {
    created: repo.createdAt.slice(0, 10),
    lastCommit:
      repo.defaultBranchRef.target.latest.nodes[0]?.committedDate.slice(
        0,
        10
      ) ?? null,
    activeDays: days.size,
    stars: repo.stargazerCount,
    archived: repo.isArchived,
  };
}
// Avoid partial updates on API errors.
await writeFile(
  file,
  JSON.stringify({ asOf, windowDays, repositories }, null, 2) + "\n"
);
