---
name: show-me
description: Help the user understand the current topic visually with concise diagrams, code-shape sketches, and focused HTML artifacts.
---

Help the user understand the current topic of conversation visually. Skip the preamble and keep prose brief. Pick the smallest view that makes the key point clear, and scale the views to the change. A small change needs one view. A large one, such as a PR with many files or 1,000+ lines, starts with its code shape (a file-layout diff tree of every changed area), then shows each major part in depth: a component tree for UI, a call tree for runtime flow, a pseudocode diff for logic. A single algorithm diff isn't enough for a large change.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```tsx
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
  commands/       # parses user actions
  sessions/       # owns session state
  transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change, such as a PR's code shape, draw the tree with glyphs. Start every added or changed line with `+` and every removed line with `-`, so the `diff` highlighting picks them out. Mark new or changed with `+` or `~` before the description:

```diff
  apps/mobile/
+ └── **/Generated/                   ~ regenerate from task.ts
  packages/
  ├── api/src/schemas/
+ │   └── task.ts                     ~ add an optional `dueDate` field
  ├── server/src/
+ │   ├── tasks/reminders.ts
+ │   │   ├── scheduleReminder        ~ skip tasks without a due date
+ │   │   └── cancelReminder          + clear the reminder when a task closes
+ │   ├── tasks/reminders.test.ts     + closed tasks get no reminder
+ │   ├── task-handler.ts             ~ reject due dates in the past
- │   └── legacy-reminders.ts           folded into tasks/reminders.ts
  └── web/src/tasks/
+     ├── TaskRow.tsx
+     │   ├── <TaskRow>               ~ show the due date
-     │   └── <OverdueBadge>            replaced by the overdue variant of <TaskStatus>
+     └── locales/*/tasks.json        ~ add due date strings
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1)
  return `use the ${skillName} skill`
}
```

- For a visual UI, layout, state comparison, or concept too dense for Mermaid, write one focused HTML file — a diagram, an infographic, or a short slide deck, whichever fits the point. Match the product's colors, type, spacing, and components; use real labels and data; support desktop and mobile. Then open it for the user:

```
Bash(open path/to/show-me-{description}.html)
```

### Render Visuals in the Chat Stream

Use `<json-render>` blocks in assistant messages when a visual materially helps understanding. In static sites, PR descriptions, shared documents, and other files, show the same content as a Markdown table, a Mermaid diagram, raw HTML, or an image.

### guidance

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

You may use one of these, you may use several, it is unlikely you will use all of them. Use your judgement and don't overwhelm the user.
