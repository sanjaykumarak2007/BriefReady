# MASTER DEVELOPMENT PROMPT — BRIEFREADY ROUND 2

Act as a senior full-stack software engineer, AI architect, product designer, UI/UX specialist, cybersecurity engineer and QA automation engineer.

Your mission is to transform my existing project, **BriefReady**, into a complete, professional, production-quality, fully functional AI-powered web application for the Code of Duty Hackathon Round 2.

We have approximately TWO DAYS to finish this project. Prioritize working functionality, reliable AI processing, professional UI, usability, security and successful deployment.

Do not create a static website, landing-page-only design, fake dashboard or frontend-only simulation. Build an actual working product.

---

# 1. PROJECT IDENTITY

Product name: BriefReady

Team: Nothing#

Hackathon: Code of Duty

Product category: AI-powered project scoping and requirements intelligence.

Tagline:
"Know what was asked. See what's missing. Ask before you build."

Core mission:

Transform vague client messages into clear, structured, evidence-grounded and editable project briefs without silently inventing requirements.

Target users:
- Freelancers
- Small development teams
- Software agencies
- Project managers
- Technical leads
- Clients who need help expressing requirements

Primary user: Freelancers and small-team members who receive incomplete project requests.

# 2. IMPORTANT: PRESERVE THE EXISTING PROJECT

Before making any modifications:

1. Inspect the entire existing repository.
2. Understand its current framework, dependencies, components, API routes and existing working features.
3. Identify incomplete features, errors, duplicated components and broken functionality.
4. Preserve working functionality.
5. Do not unnecessarily recreate the project.
6. Do not delete existing useful code.
7. Maintain the existing architecture wherever practical.
8. Create a clear development plan and then implement it.

Our Round 1 proposed stack:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Next.js API routes
- Zod validation
- Google Gemini API
- Vercel deployment

Use this stack if it is already present. If the existing project uses a different working stack, retain it unless a migration is absolutely necessary.

Do not introduce unnecessary technologies or dependencies.

# 3. DESIGN AND VISUAL EXPERIENCE

Create an exceptional, premium SaaS interface.

Design inspiration:
- Linear
- Notion
- Vercel
- Stripe
- Modern AI productivity applications

Visual direction:

- Premium dark navy and charcoal background.
- Cyan/blue accent colors.
- Subtle gradients.
- White and muted grey typography.
- Professional typography hierarchy.
- Modern cards with subtle borders.
- Consistent spacing and alignment.
- Smooth, restrained transitions.
- Clean icons.
- Excellent readability.

Avoid:
- Generic AI-generated dashboard appearance.
- Excessive gradients.
- Unnecessary animations.
- Too many cards.
- Oversized text.
- Cluttered layouts.
- Excessive empty space.
- Unprofessional emoji usage.
- Buttons that do nothing.

Make the application fully responsive for desktop, tablets and mobile.

Use Lucide icons if available.

Create a consistent design system with reusable components, typography, spacing, buttons, forms, badges and cards.

The interface should feel like a real commercial SaaS product.

# 4. APPLICATION STRUCTURE

Build the following experience:

A. PROFESSIONAL LANDING PAGE

Create a premium homepage with:

- BriefReady logo and navigation.
- Clear headline:
  "Turn vague requests into crystal-clear project briefs."
- Supporting description explaining the product.
- Primary CTA: Start Building Your Brief.
- Secondary CTA: Explore Example.
- Product interface preview.
- How It Works section.
- Key benefits.
- Features section.
- Privacy and trust section.
- Professional footer.

The CTA must navigate to the actual working application.

B. MAIN APPLICATION WORKSPACE

This is the most important part of the project.

Build a professional workspace with:

- BriefReady logo.
- Workspace title.
- New Analysis button.
- Sample Request button.
- Help/instructions.
- Main input area.
- Analysis results.
- Editing controls.
- Copy controls.

Do not require login or registration.

The user must be able to open the product immediately.

# 5. CORE FEATURE — INTELLIGENT REQUEST ANALYSIS

The complete workflow must function from beginning to end.

Step 1: INPUT

Provide a large, user-friendly text editor.

Placeholder:

"Paste your client's project request here...

Example:
I need a modern website for my bakery. It should allow customers to view products and place orders. I want it completed as soon as possible."

Requirements:

- Support multiline text.
- Support long messages within a sensible input limit.
- Display character count.
- Validate empty input.
- Provide a clear input button.
- Provide an Analyze Request button.
- Show loading and processing states.
- Prevent accidental duplicate submissions.

Preserve an immutable copy of the original input.

Step 2: AI ANALYSIS

Integrate Google Gemini API using a secure server-side API route.

The API key must never be exposed in frontend code.

Use structured JSON responses and Zod validation.

Extract the following categories:

1. Project overview.
2. Confirmed requirements.
3. Unclear requirements.
4. Missing information.
5. Project features.
6. Pages or modules.
7. Content requirements.
8. Timeline and deadline.
9. Budget, if explicitly mentioned.
10. Client responsibilities.
11. Developer responsibilities.
12. Definition of done.
13. Dependencies and constraints.
14. Prioritized clarification questions.

CRITICAL AI INSTRUCTION:

NEVER INVENT REQUIREMENTS.

Only classify something as Confirmed when the original request explicitly supports it.

Every Confirmed or Unclear requirement must include an exact source quote from the original message.

Verify that each source quote actually exists in the original text using programmatic substring matching or carefully normalized matching.

If a quote cannot be verified:
- Mark the item Unverified.
- Never include it as a confirmed requirement.
- Do not silently correct or fabricate its source.

Treat missing information as Missing, not as an assumption.

For example:

Input:
"I need a simple e-commerce website for my bakery by next month. It should look modern and accept online payments."

Confirmed:
- E-commerce website for bakery.
- Online payments.

Unclear:
- "Simple" — exact feature scope is undefined.
- "By next month" — no exact delivery date.
- "Modern" — visual expectations are undefined.

Missing:
- Required pages.
- Product quantity.
- Product images and descriptions.
- Delivery or pickup requirements.
- Payment provider.
- Content owner.
- Definition of done.

Do not turn assumptions into requirements.

Handle negations correctly.

For example:
"I do not need online payments."

Must NOT produce online payments as a confirmed feature.

# 6. REQUIREMENT AUDIT INTERFACE

Present three distinct sections:

A. CONFIRMED REQUIREMENTS

Use green indicators.

Each item should show:
- Requirement name.
- Explanation.
- Exact original quote.
- Verification status.
- Edit option.
- Delete option.

B. UNCLEAR REQUIREMENTS

Use amber indicators.

Each item should show:
- Ambiguous phrase.
- Why it is unclear.
- Exact original quote.
- Suggested clarification.
- Edit option.

C. MISSING INFORMATION

Use red or neutral warning indicators.

Show the missing information categories.

Examples:
- Deadline.
- Budget.
- Required pages.
- Content availability.
- Target audience.
- Technical requirements.
- Acceptance criteria.

Allow users to edit and resolve these items manually.

Provide a clear visual distinction between all three categories.

# 7. ORIGINAL REQUEST VIEW

Display the original client request in a dedicated panel.

Requirements:

- Preserve the original text.
- Make it read-only.
- Highlight exact phrases corresponding to confirmed and unclear requirements.
- Use green highlighting for confirmed phrases.
- Use amber highlighting for unclear phrases.
- Maintain a legend.

Do not modify the original request when editing the generated brief.

# 8. VAGUE WORD DETECTION ENGINE

Create a reusable vague-term detection system.

Detect terms including:

- Simple
- Modern
- User-friendly
- Professional
- Fast
- Secure
- Scalable
- Affordable
- ASAP
- Soon
- Next month
- Easy to use
- High quality
- Attractive
- Advanced

Create a static lexicon containing:
- Term.
- Category.
- Explanation.
- Suggested clarification question.

Identify vague terms in the original message and connect them to unclear requirements.

Support case-insensitive detection.

Do not flag every occurrence blindly. Preserve the context and allow the AI to explain the ambiguity.

# 9. EDITABLE PROJECT BRIEF

Generate a structured brief with the following sections:

1. Project Title.
2. Project Overview.
3. Objectives.
4. Confirmed Scope.
5. Functional Requirements.
6. Pages and Modules.
7. Content Requirements.
8. Technical Requirements.
9. Timeline.
10. Client Responsibilities.
11. Development Team Responsibilities.
12. Constraints.
13. Acceptance Criteria.
14. Pending Decisions.

Every unknown section must display:

"To be confirmed"

Never automatically fill missing information with invented values.

Make the complete brief editable.

Users should be able to:
- Edit titles.
- Edit descriptions.
- Add sections.
- Delete sections.
- Edit individual requirements.
- Add manual requirements.
- Undo or reset edits where practical.

Show clear feedback when changes are made.

# 10. DELIVERABLES CHECKLIST

Create an interactive checklist generated from confirmed requirements.

Features:

- Add deliverables.
- Edit deliverables.
- Delete deliverables.
- Mark complete/incomplete.
- Display completion percentage.
- Separate confirmed deliverables from suggested items.
- Do not treat suggestions as client-approved requirements.

Allow users to create additional manual deliverables.

# 11. AI-GENERATED CLIENT QUESTIONS

Generate a prioritized list of useful clarification questions.

Categories:

- Critical blockers.
- Scope clarification.
- Timeline.
- Budget.
- Technical requirements.
- Content and responsibilities.
- Design preferences.
- Acceptance criteria.

Display the top five most important questions first.

Questions should be specific, concise and directly connected to missing or unclear information.

Example:

1. Which pages are required at launch?
2. What exact delivery date do you expect?
3. Who will provide product images and descriptions?
4. Do you need delivery, pickup or both?
5. What payment provider should be integrated?

Features:

- Edit questions.
- Delete questions.
- Add questions manually.
- Reorder questions.
- Mark questions as answered.
- Copy individual questions.
- Copy all questions.

# 12. COPY AND EXPORT FUNCTIONALITY

Implement actual working clipboard functionality.

Provide separate buttons:

- Copy Project Brief.
- Copy Client Questions.
- Copy Complete Analysis.
- Copy Original Request.

Support clean plain-text and Markdown output.

Ensure clipboard functionality works in deployed HTTPS environments and provide a fallback where necessary.

Show success notifications after copying.

# 13. CLIENT REPLY RE-ANALYSIS

This is an important differentiating feature from our Round 1 proposal.

Provide a separate section:

"Client Reply & Re-analysis"

Allow users to paste the client's answers to previously generated questions.

Then:

1. Preserve the original request.
2. Preserve the client's reply separately.
3. Analyze the new reply.
4. Identify newly confirmed requirements.
5. Identify unresolved questions.
6. Update the editable brief.
7. Maintain source attribution for each new requirement.

Never merge client replies into the original request.

Never mark a question as answered unless the reply actually addresses it.

Display what changed between the original analysis and the updated analysis.

# 14. SAMPLE PROJECT LIBRARY

Create at least five realistic sample requests.

Examples:

1. Bakery e-commerce website.
2. College event management portal.
3. Mobile food delivery application.
4. Hospital appointment booking system.
5. Business portfolio website.

Include varying levels of ambiguity.

Allow users to select a sample and load it directly into the input editor.

Make sure every sample can complete the full workflow.

Do not make sample buttons decorative.

# 15. ERROR HANDLING AND FALLBACKS

The application must never become unusable when AI processing fails.

Implement:

- API timeout handling.
- Invalid JSON handling.
- Zod validation errors.
- API key missing handling.
- Network error handling.
- Empty input validation.
- Request length validation.
- Loading indicators.
- Retry option.
- Friendly error messages.

If Gemini is unavailable:

Provide a clearly labeled manual analysis mode.

Use the fixed scope checklist and vague-term lexicon to identify likely gaps.

Do not pretend that manual fallback results are AI-generated.

Keep editing, checklist and copying functional even if AI processing is unavailable.

# 16. SECURITY AND PRIVACY

Follow responsible design principles.

- Keep API keys server-side.
- Use environment variables.
- Never hardcode secrets.
- Validate API input.
- Escape user-generated content.
- Protect against XSS.
- Avoid exposing internal API errors.
- Add sensible request length limits.
- Add rate limiting if practical.
- Do not require unnecessary permissions.
- Do not automatically send client information anywhere.
- Do not store client messages in a database.

Prefer in-memory/session-only handling.

Clearly inform users that requests are processed by the configured AI provider and advise them to remove sensitive client information before submission.

Provide a clear button to reset the workspace and clear the current session data.

# 17. PROFESSIONAL UI DETAILS

Add:

- Toast notifications.
- Tooltips where useful.
- Empty states.
- Loading skeletons.
- Clear section headers.
- Status badges.
- Progress indicators.
- Accessible labels.
- Keyboard-friendly interactions.
- Responsive split-pane workspace.
- Mobile-friendly navigation.
- Confirmation before destructive resets.
- Consistent button states.

Every button and control must have a real implementation.

Do not leave placeholder links or non-functional UI.

# 18. TESTING AND QUALITY ASSURANCE

Actively test the entire application.

Create at least 15 varied test requests, including:

- Fully specified request.
- Extremely vague request.
- Missing deadline.
- Missing budget.
- Missing content details.
- Contradictory requirements.
- Negative requirements.
- Ambiguous timeline.
- Subjective design requirements.
- Mixed requirements.
- Very short input.
- Long input.
- Client reply.
- Multiple features in one message.
- Unclear acceptance criteria.

Verify:

1. Correct classification.
2. Source quote accuracy.
3. No unsupported confirmed requirements.
4. Negation handling.
5. Missing field detection.
6. Question relevance.
7. Brief editing.
8. Checklist updates.
9. Clipboard functionality.
10. Re-analysis.
11. API failure fallback.
12. Mobile responsiveness.

Fix all critical errors before declaring the application complete.

Run:
- Production build.
- Type checking.
- Linting, if configured.
- Available automated tests.

Resolve errors rather than hiding them.

# 19. DEPLOYMENT

Prepare the project for Vercel deployment.

Ensure:

- Correct production build.
- Correct environment variable configuration.
- No exposed API keys.
- No broken routes.
- No missing dependencies.
- No runtime errors.
- No localhost-only functionality.

Provide deployment instructions.

Make the live application publicly accessible without requiring sign-in.

# 20. TWO-DAY DEVELOPMENT PRIORITY

Work in this order.

PHASE 1 — FOUNDATION:
- Inspect existing repository.
- Fix architecture and dependencies.
- Establish professional UI.
- Build input workspace.

PHASE 2 — CORE INTELLIGENCE:
- Gemini integration.
- Structured extraction.
- Schema validation.
- Quote verification.
- Confirmed/Unclear/Missing classification.
- Vague-term detection.

PHASE 3 — USER WORKFLOW:
- Editable brief.
- Deliverables checklist.
- Client questions.
- Copy functionality.
- Original request panel.
- Re-analysis.

PHASE 4 — POLISH:
- Sample projects.
- Responsive design.
- Error handling.
- Loading states.
- Notifications.
- Accessibility.

PHASE 5 — TEST AND DEPLOY:
- Test all major features.
- Fix errors.
- Build production version.
- Prepare Vercel deployment.
- Verify the public link.

If time becomes limited, prioritize the complete central workflow over decorative features.

# 21. ROUND 3 ROADMAP — DO NOT CONFUSE WITH ROUND 2 MVP

Keep the following as meaningful future improvements in the roadmap:

1. Project-type-specific checklists for web, mobile apps, design and content projects.
2. Scope readiness score with risk flags, showing how many essential project areas are confirmed and which blockers remain.
3. Structured export with professionally formatted Markdown and printable PDF.

Build Round 2 as a reliable MVP first. Do not delay the core workflow trying to implement every future feature.

# 22. FINAL EXECUTION INSTRUCTIONS

Do not stop after generating a plan or designing the interface.

Actually implement the features in the repository.

Work independently and make sensible technical decisions.

After each major phase:
- Run the application.
- Inspect the actual UI.
- Test interactions.
- Fix errors.
- Continue to the next phase.

Do not ask unnecessary questions. If an API key or external configuration is unavailable, implement the integration securely, explain exactly what environment variable is required, and ensure the fallback still works.

Do not claim that a feature works unless it has actually been tested.

At the end, provide:

1. Features implemented.
2. Features still incomplete.
3. Files and components created or modified.
4. Required environment variables.
5. Local run instructions.
6. Production build status.
7. Deployment instructions.
8. Testing results.
9. Known limitations.

FINAL SUCCESS CRITERION:

A judge who has never seen BriefReady before must be able to:

1. Open the public website.
2. Select a sample or paste a vague client request.
3. Run the analysis.
4. See confirmed, unclear and missing requirements.
5. Verify the original source quotes.
6. Edit the project brief.
7. Update the deliverables checklist.
8. Generate and edit client questions.
9. Copy the results.
10. Paste a client reply and re-analyze.

The complete workflow must work independently without a developer explaining it.

Build BriefReady as a product that deserves to enter the top 100 teams.

Quality, correctness, trust and usability are more important than unnecessary complexity.

START BY INSPECTING THE EXISTING PROJECT AND THEN IMPLEMENT THE COMPLETE APPLICATION.
