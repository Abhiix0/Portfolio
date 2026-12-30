const github = 'https://github.com/Abhiix0/';
export const projects = [
  {
    id: 'spawn',
    title: 'SPAWN',
    decision:
      'I separated inspection from repair so you can explore a repo without changing it.',
    act: 'Create',
    line: 'Everything begins somewhere.',
    purpose:
      'A local-first CLI for creating, inspecting and diagnosing Python projects.',
    notes:
      'Starting a service is easy. Knowing where to look in an unfamiliar one is harder. I built Spawn to pair Python templates with read-only inspection. Static evidence can miss dynamic imports, so repair is a separate, explicit doctor --fix step.',
    links: {
      Source: github + 'Spawn',
      Website: 'https://spawnio.pages.dev/',
      Documentation: 'https://spawnio.pages.dev/docs',
      PyPI: 'https://pypi.org/project/spawnio/',
    },
  },
  {
    id: 'havoc',
    title: 'HAVOC',
    decision:
      'I track cleanup separately. A passing test can still leave a container behind.',
    act: 'Break',
    line: 'Break it. Understand it. Make it stronger.',
    purpose:
      'A local Windows IDE for testing how software responds to controlled failures.',
    notes:
      'I built a Rust core behind a Tauri and React desktop. Source mutations and Docker runs use isolated snapshots. Isolation costs setup time, but protects the original. SQLite records workload outcome separately from cleanup so a passing run cannot hide a failed teardown. In development.',
    links: {
      Source: github + 'Havoc',
      Architecture: github + 'Havoc/blob/main/docs/ARCHITECTURE.md',
      Status: github + 'Havoc/blob/main/docs/ROADMAP.md',
    },
  },
  {
    id: 're-exist',
    title: 'RE:EXIST',
    decision:
      'We built one agent together. I worked on AFTERLIFE, memory, integrations and the CLI.',
    act: 'Revive',
    line: 'Before the first commit. Beyond the last.',
    purpose:
      'One reasoning agent investigates which software is worth building or reviving.',
    notes:
      'A quiet repository can still solve a real problem. We built two read-only investigations around one agent. I worked on AFTERLIFE, intelligence integrations, memory and the CLI. Local SQLite history preserves partial evidence and source links, even without a model. Gaps stay explicit and a human decides whether to proceed.',
    links: {
      Source: github + 'RE-EXIST',
      Architecture: github + 'RE-EXIST/blob/main/docs/ARCHITECTURE.md',
    },
  },
] as const;
export type ProjectId = (typeof projects)[number]['id'];
