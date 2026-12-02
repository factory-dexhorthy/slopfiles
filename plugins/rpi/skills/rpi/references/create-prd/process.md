# Create a Product Requirements Document

Work with the user to define what they want to build and why: the problem, success measure, user experience, functionality, and behavior. Keep implementation questions for the TDD.

Follow these steps in order, working with the user in the main conversation.

## 1. Read the Available Context

Read the task directory's workflow documents and named sources in full. Work from the inputs present, whether that is research, a design discussion, or a short request. Reference upstream documents for facts and surface missing product context as questions.

When the conversation depends on current code behavior, use the research agents to establish it. Wait for the results and update the research document when one exists.

For UI work, use the research's design-system findings. Investigate components, colors, typography, spacing, and theming when more context is needed for mockups.

## 2. Read the Templates

Read `$SKILLBASE/references/create-prd/references/prd_template.md`, `$SKILLBASE/references/decisions.md`, and `$SKILLBASE/references/show-me.md`.

## 3. Draft the Whole PRD

Write `NN-prd-<description>.md` using the next available number, with every section drafted. Fill `repos` with the relevant identifiers and SHAs, or use `repos: []`.

- **Problem to Solve:** the problem as you understand it.
- **Success:** a measure suited to the work, such as adoption, a benchmark, errors, latency, or a qualitative result. For small work with no useful measure, say so.
- **Solution Details:** every product decision, following `decisions.md`, with headers that state the result, such as "D1. Reviewers comment without signing in."
- **Solution** and **Scope:** a short summary of the decisions and their boundaries.

For UI choices, save focused `mockup-<description>.html` files in the task directory. Match the user's product, use realistic labels, and link each mockup beside its explanation in the document and conversation. In a shared doc, put each mockup inline as a `<droid-visualization>` block instead, as in Share the Documents in `planning-infra.md`.

For technical questions about schemas, storage, or code structure, record them under **Deferred to TDD**.

## 4. Revise Until the User Approves

Ask the user to read the PRD from the top and give feedback on anything. Offer to open it in VS Code, Cursor, or the user's preferred editor or browser.

Apply each piece of feedback as `decisions.md` describes, and rework **Solution**, **Scope**, and the mockups to match. Keep revising until the user approves the whole PRD.

## 5. Read the Final-Answer Template and Respond

After approval, read `$SKILLBASE/references/create-prd/references/prd_final_answer_resolved.md` and use it for the handoff. TDD is the usual next step; the user can also choose an outline or direct implementation.
