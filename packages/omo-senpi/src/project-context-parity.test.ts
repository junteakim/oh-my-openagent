import { createHash } from "node:crypto"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"

import { createExtensionRuntime, loadProjectContextFiles } from "@code-yeongyu/senpi"
import { createMinimalSenpiResourceLoader } from "../../senpi-task/src/senpi/minimal-resource-loader"

function contextFingerprint(files: Array<{ path: string; content: string }>) {
  return files.map((file) => ({
    path: file.path,
    sha256: createHash("sha256").update(file.content).digest("hex"),
  }))
}

describe("OMO native project-context parity", () => {
  test("#given one native project contract #when main and child loaders resolve it #then path and SHA match while child resources stay minimal", () => {
    const rootDir = mkdtempSync(join(tmpdir(), "omo-project-context-parity-"))
    const agentDir = join(rootDir, "agent")
    const cwd = join(rootDir, "project")
    const contractPath = join(cwd, "AGENTS.md")
    mkdirSync(agentDir, { recursive: true })
    mkdirSync(cwd, { recursive: true })
    writeFileSync(contractPath, "Fallback project contract")

    try {
      const mainFiles = loadProjectContextFiles({ cwd, agentDir })
      const childLoader = createMinimalSenpiResourceLoader({
        runtime: createExtensionRuntime(),
        cwd,
        agentDir,
      })
      const childFiles = childLoader.getAgentsFiles().agentsFiles

      expect(mainFiles).toHaveLength(1)
      expect(mainFiles[0]?.path).toBe(contractPath)
      expect(contextFingerprint(childFiles)).toEqual(contextFingerprint(mainFiles))
      expect(childLoader.getExtensions()).toEqual({
        extensions: [],
        errors: [],
        runtime: expect.any(Object),
      })
      expect(childLoader.getSkills()).toEqual({ skills: [], diagnostics: [] })
      expect(childLoader.getPrompts()).toEqual({ prompts: [], diagnostics: [] })
      expect(childLoader.getThemes()).toEqual({ themes: [], diagnostics: [] })
    } finally {
      rmSync(rootDir, { recursive: true, force: true })
    }
  })
})
