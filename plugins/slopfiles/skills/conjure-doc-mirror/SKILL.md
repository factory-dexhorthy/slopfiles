---
name: conjure-doc-mirror
description: Publish a Markdown doc (with mock-ups, Mermaid diagrams and option pages) as a Conjure site where reviewers leave shared comment threads, then apply those comments and reply to them. Use when the user wants a doc shared as a web page, a Conjure mirror of a doc, or asks to read or answer review comments from that page.
---

# conjure-doc-mirror

The Markdown file stays the source of truth. The Conjure site is a read-only mirror that you rebuild after every change. Reviewers comment on the site, and everyone with access sees the same threads live in a right-hand gutter. You read those comments, change the doc, and reply on the site.

This skill covers the mirror only. Write the doc itself with the `rpi` skill (its `prose.md` and `show-me.md` references cover wording and mock-ups).

## Publish

1. Pick a site slug once, for example `doc-<topic>`, and reuse it so the URL and the comments never change.
2. Make sure the comment store exists (see [Shared comments](#shared-comments)).
3. Run:

   ```bash
   scripts/publish.sh <slug> <path/to/doc.md> --label "<Kind> · <Topic>" [--intro "<one line>"] [--questions <dir>] [--pdf <file>]
   ```

   - `--label`: the header tag, such as `PRD · Reviews` or `RFC · Caching`.
   - `--questions <dir>`: each `*.md` in the folder becomes `<name>.html`. Link to it from the doc by bare filename, such as `options-foo.html`.
   - `--pdf <file>`: adds a PDF button to the header.
   - `--source <text>`: replaces the footer's "Mirrors <file>" line.
4. Run `scripts/publish.sh` again after every edit to the doc. Each deploy is a new Conjure version at the same URL, and comments carry over.

If `conjure` reports an auth error, ask the user to run `conjure login`.

## What the builder expects from the Markdown

- `# Title` becomes the page title. Each `## Section` becomes a numbered card and a header nav link, so keep `##` headings short.
- An image followed straight away by a numbered list becomes a figure: image left, numbered notes right. Number the callouts in the image to match the list.
- A paragraph that is just a link starting "See the options" right after that list becomes a button under the image.
- `` ```mermaid `` fences render as diagrams.
- A question page that contains `> **Decided: …**` gets a "Decided" label; others get "Open question".
- Relative image and PDF links are copied into the site, so keep images next to the doc (question pages fall back to the doc's folder).
- YAML front matter is dropped.
- Only real `##` headings become nav links. `##` lines inside code fences don't.
- Anything between `<!-- site:hide -->` and `<!-- /site:hide -->` is left off the site. Use it for notes aimed at other viewers of the Markdown, such as "this viewer doesn't show images, open the PDF".

Before the first publish, and whenever you add mock-ups, read `references/polish.md`. It lists the display feedback earlier reviewers gave on these sites.

## Sub-pages for decisions

Keep the main doc about the chosen design. When a decision comes up mid-review, put the comparison on its own page instead of in the doc:

1. Write `<questions>/options-<topic>.md` with a `# Decision: <question>` title, one image per option, and your recommendation.
2. In the doc, show the image of the current pick, then its numbered notes, then a paragraph that is only a link:

   ```markdown
   ![Reviewer picker](reviewer-picker.png)

   1. Search by name.
   2. Avatars show who is already asked.

   [See the options we compared →](options-reviewer-picker.html)
   ```

   The builder puts that link as a button under the image, so readers can see which picture the decision belongs to.
3. Once the user decides, add `> **Decided: <option>. <one-line reason>.**` near the top of the sub-page, update the doc's image and notes to match, and redeploy. The page label changes from "Open question" to "Decided".

Make a sub-page even for small calls, such as an icon or a default value. The record of what you compared then stays out of the doc's prose but is still one click from the image it explains. Reviewers can comment on sub-pages too; each page has its own threads.

## Shared comments

`scripts/review.js` keeps comments in whatever `window.docReviewStore` the page provides. `publish.sh` loads one from `~/.cache/conjure-doc-mirror/store.js` when that file exists. Without it, comments stay in each reviewer's browser and nobody else sees them.

If the file is missing, write it before the first publish. Use the `conjure` skill to find the site's built-in storage, keep every comment in one collection named `doc-review`, and expose this interface:

```js
window.docReviewStore = {
  me: async () => ({ name }),            // the signed-in viewer
  list: async (page) => [comment],       // every comment whose page matches, all pages of results
  add: async (comment) => comment,       // returns it with its new id
  patch: async (id, fields) => {},
  remove: async (id) => {},
  subscribe: (onChange) => unsubscribe,  // call onChange when anyone adds, edits or removes a comment
};
```

A comment looks like this. A reply has `parent` set to its thread's `id` and no `anchor`.

```json
{
  "id": "…",
  "page": "/index.html",
  "anchor": { "section": "Solution › Ask people for a review", "kind": "image", "snippet": "Review request dialog", "src": "review-request.png" },
  "text": "Can we drop the second button?",
  "name": "Ana",
  "at": 1793642640000,
  "resolved": false
}
```

`kind` is one of `heading`, `paragraph`, `list-item`, `table`, `code`, `diagram`, `quote` or `image`. `snippet` is the first 160 characters of the block, the image alt text, or the Mermaid source.

After writing the store, test it against the real site: add a comment, list it, patch it, remove it. Keep the store file out of this skill's folder; it stays on this machine.

## Check before you share

The live site usually sits behind SSO, so a headless browser can't load it. Check the built folder instead, which is the exact set of files you deployed (`$TMPDIR/conjure-doc-mirror/<slug>/`, or build to a folder of your own with `node scripts/site.mjs <doc.md> <out>`). The built folder has no shared store, so its comments stay in the local browser:

- Every `missing asset:` warning from the build is a broken image on the site. Fix the path or copy the file, then rebuild.
- Open `index.html` with `agent-browser`. Confirm that each `pre.mermaid` has an `svg`, that no `img` has `naturalWidth` 0, and that clicking a block opens a comment box in the gutter.

Give the user the Conjure URL.

## Read and answer review comments

When the user asks you to handle comments, read them from the site yourself: list the `doc-review` collection for each page with the `conjure` skill, and skip threads with `resolved: true`. Then:

1. Find each thread's target in the Markdown by `anchor.section` plus `anchor.snippet`. For `kind: "image"`, change the mock-up named in `src`, not the prose. Read the replies too; they often settle or change the request.
2. Treat each thread as a change request or a question. Change what is clear. Ask the user about the rest one at a time.
3. Rebuild and redeploy.
4. Reply on each thread you handled with what you changed, and set `resolved: true`. On threads you didn't change, reply with why or with the question you asked, and leave them open. Sign replies with `name` set to the user's name plus "(agent)".
5. List each thread in chat with what you did.

A thread whose target no longer matches the doc shows as "Outdated" in the gutter. Resolve it if your edit covered it; otherwise find the new spot and say where in your reply.

If you can't reach the site's storage, ask the user to open the page and click Copy in the gutter. That copies the open threads as XML:

```xml
<doc-review page="https://…/index.html" copied="2026-11-02T18:04:00Z">
  <comment id="…" section="Solution › Ask people for a review" kind="image" src="review-request.png" author="Ana">
    <target>Review request dialog</target>
    <body>Can we drop the second button?</body>
    <reply author="Sam">Agree, the menu covers it.</reply>
  </comment>
</doc-review>
```

Handle it the same way, then list in chat what you'd reply so the user can resolve the threads.
