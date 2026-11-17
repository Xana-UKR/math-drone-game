# Blog article — working notes

Notes for writing a blog post about building Math Drone Defense with an AI coding agent.
Everything decided so far, so a next session can continue without re-asking.

**Status (2026-11-17):** topic, brief and plan agreed. Next step: write the full draft from the plan below.

---

## 1. Goal

- Write a blog post about the author's experience building this game with an AI coding agent.
- **Where:** Edhouse TechBlog / news on edhouse.eu.
- **Language:** English.
- **Length:** medium, ~2,000 words (1,800–2,200).
- **Audience:** general tech readers.
- **Tone:** light, personal, a little humorous.
- **Visuals:** a diagram of the work process. A screenshot of the game is optional, since the graphics are still rectangles.

## 2. Main idea

> AI made a personal, one-family app cheap. It didn't make it free. A "30-minute app" is either
> generic or somebody else's. An app that fits *your* needs costs you thinking: about what it does,
> how the AI should work, and how the work is planned and checked.

**Closing line:** *The AI wrote every line. I just had to know what every line was for.*

**Honest framing (agreed):** you don't need to know the programming *language*, but you do need
*engineering thinking*. Don't claim that anyone can do it with no thinking at all.

## 3. Title

**Recommended:** *I Vibe-Coded a Math Game for My Daughter. The Code Was the Easy Part.*
**Subtitle option:** *You Don't Need to Read the Code. You Do Need to Think Like an Engineer.*

Other candidates:
- I Vibe-Coded a Math Game for My Daughter. The Code Was the Easy Part.
- My AI Wrote the Code. I Still Had to Decide Everything Else.
- A Home-Made App in 30 Minutes? Only If You Don't Care What It Does.
- "Vibe-Code a Game in 30 Minutes" Didn't Mention the Hours Before
- A Math Game in 30 Minutes? Mine Took 20 Hours, and the AI Wasn't the Slow One
- Home-Made Software: What It Really Takes to Vibe-Code an App for Your Kid

---

## 4. Brief for the publishing team (final)

**Working title:** *No App Fit My Daughter, So I Built One in a Language I Can't Read* (alternatives in §3)
**Author:** [name]
**Channel:** Edhouse TechBlog / news on edhouse.eu
**Language:** English
**Length:** about 2,000 words
**Audience:** general tech readers
**Tone:** light, personal, a little humorous

**Pitch:** No maths app fit my 7-year-old daughter, so I had an AI build one for her. I'm a C++
developer who doesn't know TypeScript, has never built a web app, and doesn't read the generated
code. The AI wrote every line. It still took 20+ hours, because an app that fits *your* needs means
deciding a lot before any code exists: what the app does, how the AI must behave, and how the work
is planned and checked.

**Key message:** AI makes personal software cheap, but not free. You don't need to know the
programming language, but you still need engineering thinking.

**Outline:**
1. **The need.** None of the maths apps we tried fit my daughter. The era of personal software means I can build one that does.
2. **Personal software is a thing.** 2–3 known examples of one-person or one-family apps, then a short intro of me and the tools (named once).
3. **The 30-minute myth.** A generic app, like Snake, takes 30 minutes. A specific one doesn't.
4. **What I wrote before any code, and why** (core section). Four areas: design, rules for the AI, the plan (overall plan + per-step template), and the reasoning. Plus the guardrails.
5. **What I'd change next time.** Fewer stops: the AI resolves what the spec answers and asks only about real decisions.
6. **Where it stands.** The game logic is done and my daughter has played it; graphics are next, with a plan to finish by New Year.
7. **Do you need to be a programmer?** No, but you need engineering thinking.

**Visuals:** a work-process diagram; an optional game screenshot.
**Before publishing:** check the external examples; no app names for the apps we tried.

---

## 5. Full plan (detailed)

### 1. The need (~250 words)
- A 7-year-old daughter who needs maths practice.
- None of the apps we tried were right. Describe the gaps; **don't name the apps**:
  - no speed control;
  - no number-range selection;
  - too many answer options;
  - wrong answers that were too easy, not the mistakes children really make;
  - no addition and subtraction mixed in one session;
  - "…you name it."
- The realisation: this is the age of **personal software**. If nothing fits, build the thing that does, cheaply.

### 2. Personal software is a thing now (~200 words)
- Put the story in context with 2–3 well-known examples. **Check each one before publishing**; they were named from memory:
  - **Robin Sloan, "An app can be a home-cooked meal" (2020):** a messaging app built only for his family.
  - **Kevin Roose (New York Times, 2025):** a non-programmer "vibe-coding" small personal apps (e.g. one suggesting a packed lunch from a photo of the fridge).
  - **Andrej Karpathy:** coined "vibe coding" (2025) and wrote about building his own small app, MenuGen.
  - Optional: **Maggie Appleton** on "home-cooked software" and "barefoot developers".
- One line about the author: C++ background, no TypeScript, never built a web app, doesn't read the generated code.
- Name the tools **once**: Claude Code in VS Code, on the cheapest (~$21) subscription, never close to its limits. Stay tool-neutral after that.

### 3. The 30-minute myth (~250 words)
- Yes, you can get an app in 30 minutes, **if you don't care what it does**. Ask an AI for Snake and you get Snake, the same as every other Snake. But why would you need it?
- You build your own app because you want something *specific*. Saying what "specific" means, telling the AI all of it, and thinking through edge cases and problems is the hard part.
- **Central passage (the author likes it):**
  > "A math game where you shoot tanks with the right answer" sounds like a complete idea. It
  > isn't. It's a heading. As soon as you try to describe it precisely enough for someone else to
  > build, the questions start coming, and none of them are about programming.
- Back it up with **only 2–3 one-sentence examples**, no deep dive (the author doesn't want a long list of decisions):
  - a tank's number never changes while she's thinking: *"the answer never changes under the player's finger"*;
  - wrong answers are real mistakes (14 instead of 15), not random numbers;
  - she must never lose while playing perfectly. A simulation found she could, in ~5% of games.
- The point: it's not only game logic you have to decide in advance, but also **how the AI is used, the plan of work, and the guardrails around it**.
- Time spent: 4–8 hours before the first line of code, 20+ hours in total. **Not tracked; present it as an estimate.**

### 4. What I wrote before any code, and why (~700 words, the core section)
Structure: **four areas the author had to define**, each with its own document.

| Area | Document (repo) | What it defines |
|---|---|---|
| What the app does | Design document (`DESIGN.md`) | Game rules, the target player, what was rejected (so it isn't argued again), open questions |
| How the AI must behave | Agent rules file (`CLAUDE.md`) | Hard rules, when to stop and ask, what it may never touch, the end-of-step report |
| How the work is planned | Plan (`PLAN.md`) | A ladder of small steps, decisions already made, a status line handing over to the next session |
| Why the rules exist | Workflow notes (`WORKFLOW.md`) | The reasoning, for the author. The AI doesn't need it |
| What was learned | Journal (`JOURNAL.md`) | Findings, so the next session doesn't rediscover them |
| Each step | Specs (`specs/NN-name.md`) | ~15 lines, including an explicit **out-of-scope** list |

Points to cover:
- **The plan has two layers:**
  - **an overall plan**: a ladder of small steps (scaffold → tanks move → problem generation → tap to shoot → hearts → winning → … → simulation), each playable or checkable on its own;
  - **a template every step follows**:
    1. write the spec → **stop, the author approves**;
    2. write tests → **stop, the author approves** (reviews test *names*, which read like English, e.g. *"rejects a problem whose answer matches a second tank"*);
    3. the AI implements until all checks pass;
    4. the author verifies (checks, which files changed, plays it);
    5. commit, update the plan's status line, note findings in the journal.
- **Requirements for the AI (examples):**
  - never change a test to make it pass;
  - never touch files the spec didn't name;
  - ask when the spec is ambiguous or contradictory, or when the design document doesn't cover a decision;
  - stop at the two review points. Lesson from day one: the AI ran straight past "wait for approval" because the steps read like a to-do list. *"A step only stops if it says it stops."*
- **Guardrails for the AI:**
  - **Deterministic work goes to scripts and automatic checks, not instructions:** *"An instruction is a probability; a rule the computer checks is a guarantee."* Examples: lint rules keep the game logic separate from the browser, one command checks everything, and a pre-commit hook blocks a failing commit. (The old "trust, but check" section lives here now, as one point.)
  - **No endless test-and-fix loops:** the coding helper stops if the same failure happens twice, or after five attempts.
  - **The right model for the job:** a cheaper model writes code against tests (which check it automatically); the strongest model does review, which nothing checks.
  - **One helper agent only**, for implementation. More agents means more copies of the same rules that drift apart.
- **The C++ analogy (one line at most):** review the header and the unit tests, and trust the implementation because the tests hold it.
- **Visual:** the two-level diagram (below).

### 5. What I'd change next time (~300 words)
- Too many stops, and the **code-review stops** were the worst. The author barely understood the reports because they were about a technology the author doesn't know, and spent a long time typing "ok, fix it."
- The fix the author actually applied, roughly: *"Don't write me the full code-review report. Fix everything the specification already answers. Only ask me about real contradictions, ambiguities, or things nobody has defined."*
- After that the questions were real decisions only the author could make. Examples from the repo:
  - fix the "perfect player loses" problem by spawning fewer tanks, or by changing the order tanks are offered in;
  - make the game harder once she stopped making mistakes;
  - close numbers on the board vs. a wide spread of answers;
  - where the log of her answers lives.
- The rule: **put the human only where a human decision is needed.**
- Honest note: it's not clear the test-name reviews were needed either. Beginners over-check. That's the next experiment.

### 6. Where it stands (~120 words)
- The game logic is done and tested, and the daughter has played it. One sentence only; her testing isn't a focus.
- The graphics are next (tanks are still coloured rectangles; *"she will play for the explosion"* is in the design doc).
- Paused because of work, with a plan to finish by New Year.

### 7. So, do you need to be a programmer? (~250 words)
- **You don't need:** the language, the framework, or the ability to read the code.
- **You do need to:**
  - say precisely what "correct" means, including the awkward cases;
  - cut the work into small, checkable steps;
  - write down what *not* to do;
  - set rules and guardrails for the AI;
  - check results, not reports;
  - know which decisions are yours.
- **It's engineering thinking, not syntax.** It can be learned, but it is the work, and the 30-minute videos skip it.
- Close: *The AI wrote every line. I just had to know what every line was for.*

### Diagram (Mermaid; export to an image if the blog can't render it)

```mermaid
flowchart TB
    subgraph Plan["Overall plan: a ladder of small steps"]
        S0[Scaffold] --> S1[Tanks move] --> S2[Problems] --> S3[Tap to shoot] --> S4[Hearts & winning] --> S5[...] --> S9[Simulation]
    end
    subgraph Step["Every step follows one template"]
        A[Spec<br/>what, and what NOT] -->|author approves| B[Tests<br/>plain-English names]
        B -->|author approves| C[AI writes code<br/>until checks pass]
        C --> D[Author verifies & plays]
        D --> E[Commit, update plan, note findings]
    end
    Plan -.-> Step
```

---

## 6. Author feedback to respect (what was dropped and why)

- **No long section listing game decisions.** "The decisions nobody warns you about" was cut; mention only 2–3 examples. The point is that *many things must be decided beforehand*, not the decisions themselves.
- **No separate "Trust, but check" section.** It's one point inside the AI requirements.
- **The daughter as tester:** a single sentence, merged into "Where it stands".
- **Not a list of mistakes or journal anecdotes.** The author prefers general ideas over a catalogue of bugs.
- **Tools:** name them once, then stay neutral.
- **Don't name the apps** that didn't fit.

## 7. Facts from the author (not in the repo)

- The daughter played the game; the logic works.
- Time: not tracked. Estimate: 4–8 h of specification and planning before code, 20+ h in total.
- Cost: the cheapest Claude subscription (~$21), never close to the limits.
- The code-review change described in §5, section 5, was the author's own instruction to the AI.
- The project is paused because of work; the author hopes to finish it by New Year.

## 8. Useful source material in the repo

- `WORKFLOW.md`:
  - *"Prefer mechanical enforcement over agent instruction. An instruction is a probability; a lint rule is a guarantee."*
  - *"If the author would ever have to remember to do it, make it a script or a hook. If the agent would ever have to choose to respect it, make it a lint rule or a test."*
  - *"Match the model to the verification signal, not to the difficulty."*
  - The failure-modes list, including "running straight past a review gate" and "a runaway implement-test loop".
- `DESIGN.md` §19: the learning goal (directing an AI agent, not just getting a finished game). §2: *"She will play for the explosion."* §5: *"The answer never changes under the player's finger."*
- `CLAUDE.md`: the increment loop with two hard stops, "ask before acting when…", and the end-of-step report template.
- `PLAN.md`: the step ladder (0 → 10+) and the current status (7b done; next is 9, the simulation harness).
- `JOURNAL.md`, increment 6: the simulation that found a perfect player still losing a tank in 5.1% of runs.

## 9. Open items before publishing

- [ ] Check the external examples in §5, section 2, and their sources; pick 2–3.
- [ ] Decide how deep section 4 goes for a general audience (table + diagram + ~6 rules, or lighter).
- [ ] Add the author's name.
- [ ] Optional: take a screenshot of the current game.
- [ ] Write the full draft (an earlier draft exists in chat history but follows an older structure; rewrite it from §5).
