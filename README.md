# Saeed Vaziry

Personal website built with Astro and pnpm 10. Run `pnpm dev` for local development and `pnpm build` for a production build with the full article search index.

## Project directory

Edit `src/data/projects.ts` and add a 600 × 350 SVG under `src/assets/projects/` with the matching image name. For a public repository, add its owner/name as a key in `src/data/project-activity.json` with an empty object, then run `pnpm projects:refresh` with an authenticated GitHub CLI. Commit the updated snapshot with the site. Builds and page views use only local data.

The first four entries in the directory appear under Selected work. Public projects are ordered by the number of UTC days Saeed authored a commit on the default branch in the last 90 days. New projects get 30 additional points on launch day, decreasing by one each day. The last author commit breaks ties. Stars are for display. Products without public app repositories follow recent work. Older projects, support-only packages and archives follow in that order.

## Writing

Posts live in `src/data/blog/`. Use `##` for sections. Tables support GitHub Markdown alignment and scroll horizontally when needed. Fenced code blocks keep indentation and offer copy and line wrapping.

Use a `mermaid` fence for diagrams. Add the optional `responsive` modifier to switch a left-to-right flowchart to top-down layout on phones. Readers can switch between the diagram and its original source.

````md
```mermaid responsive
flowchart LR
    accTitle: Logging pipeline
    api[API] -->|UDP| vector[Vector] --> db[(ClickHouse)]
```
````

For a cover, add a 5:2 PNG under `src/assets/writing/` and include the filename stem and alt text in the post frontmatter. Astro produces responsive WebP files and uses the illustration in the social preview.

```yaml
cover:
  art: elk-migration
  alt: Server logs passing through a filter into a columnar database.
```
