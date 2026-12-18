# magma-dev

The Claude Code plugin of the maintainers of this repository: the skills that work on Magma
itself. Its skills are invoked as `/magma-dev:<skill>`. The plugin that ships to the products is
another one, `projects/claude-plugin` (`/magma:<skill>`), and never takes a maintainer skill.

## How it loads

A folder of `.claude/skills/` that holds a `.claude-plugin/plugin.json` is a skills-directory
plugin: Claude Code loads it for everyone who works in the repository, with no marketplace, no
install and no setting, once the folder is trusted, and reads it in place, so an edit counts at
the next session or after `/reload-plugins`. Its skills, under `skills/`, take the `name` of the
manifest as their prefix. Sources: https://code.claude.com/docs/en/plugins/create.md
("skills-directory plugin") and https://code.claude.com/docs/en/plugins/loading.md ("Plugins
shared through a repository").

Two cases where the copy you see is not the one you edit:

- **A worktree of the desktop app** loads the plugin from the main checkout's `.claude/skills/`,
  not the worktree's. To try a change of a skill on a branch, start a session with the
  worktree's copy, which takes precedence for that session:
  `claude --plugin-dir .claude/skills/magma-dev`.
- **A session started in a subfolder** does not load it: start it at the root of the
  repository.

## The skills

| Skill | What for |
|---|---|
| `component-new` | Build a new component from the proposal a pattern made |
| `context-review` | Bring the agent context up to date before a pull request |
| `magma-figma-component` | Align a component of the Figma library with the code |
| `paradigm-check` | Judge the issues and pull requests of contributors, and reply; launched by a maintainer only |
| `design` | Design a view, a flow or a rule from the maintainer's words: each statement by level, checked against what is decided, recorded in the register of choices, a view built piece by piece |
| `design-language`, `design-layout`, `design-block`, `design-pattern` | The children of `design`: new, change, preview and list of the files of their level; launched by name, or read by `design` |
| `when-and-where` | Write the need and the place of a family of components, the files 4 and 5 of epic #1579, from where it stands |

The skills of this plugin are for the design system itself. The state of the work, its preview
and the merges a person approves are not among them: until the team picks the skills for the
work of every repository, they go through an external skill, `/v2:work` of the plugin v2
(`docs/WORKFLOW.md` rule 2, #1584).

## Adding or changing a skill

A skill is `skills/<name>/SKILL.md`, its frontmatter `name` equal to its folder; the files it
reads sit next to it. A skill with side effects or a high cost that only a person should launch
takes `disable-model-invocation: true`: its description then stays out of what every session
loads. Name the new skill in `AGENTS.md` as `/magma-dev:<name>`.

A family of skills has one entry and its children (`design`, #1625): only the entry is chosen
from what the person says; the children take `disable-model-invocation: true` and are launched
by name or read by the entry; what they share is written once, in the `references/` of the
entry, and a child holds only what differs.

Its description says what it does and when to use it in 300 characters at most; the rest goes
in its body. Claude Code lists the descriptions of every plugin the person has enabled within one
budget, and drops those of the skills used least when they do not fit: a skill listed by name
only is not chosen from what the person says (#1575).

`nx run magma:check.agent-context` holds the plugin (`scripts/agent-context.ts`, "projects and
skills"): every skill named in `AGENTS.md`, its name and description valid, its description
within 300 characters and the budget of what every session loads, and the copies a skill keeps of what another file
decides (the scales and the store of `paradigm-check`).
