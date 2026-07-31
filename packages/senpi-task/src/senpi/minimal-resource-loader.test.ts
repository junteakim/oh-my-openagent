import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"

import { createExtensionRuntime } from "@code-yeongyu/senpi"

import { createMinimalSenpiResourceLoader } from "./minimal-resource-loader"

describe("minimal Senpi resource loader", () => {
  test("#given global and project context files #when a child loader is created #then it loads only native project context", () => {
    const rootDir = mkdtempSync(join(tmpdir(), "senpi-task-minimal-loader-"))
    const agentDir = join(rootDir, "agent")
    const cwd = join(rootDir, "project")
    mkdirSync(agentDir, { recursive: true })
    mkdirSync(cwd, { recursive: true })
    writeFileSync(join(agentDir, "AGENTS.md"), "Global context")
    writeFileSync(join(cwd, "AGENTS.md"), "Project context")

    try {
      const loader = createMinimalSenpiResourceLoader({
        runtime: createExtensionRuntime(),
        cwd,
        agentDir,
      })

      expect(loader.getAgentsFiles().agentsFiles).toEqual([
        { path: join(agentDir, "AGENTS.md"), content: "Global context" },
        { path: join(cwd, "AGENTS.md"), content: "Project context" },
      ])
      expect(loader.getExtensions().extensions).toEqual([])
      expect(loader.getSkills().skills).toEqual([])
      expect(loader.getPrompts().prompts).toEqual([])
      expect(loader.getThemes().themes).toEqual([])
      expect(loader.getSystemPrompt()).toBeUndefined()
      expect(loader.getAppendSystemPrompt()).toEqual([])
    } finally {
      rmSync(rootDir, { recursive: true, force: true })
    }
  })
})
