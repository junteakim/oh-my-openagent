import { createHash } from "node:crypto"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"

import { createExtensionRuntime, loadProjectContextFiles } from "@code-yeongyu/senpi"

import { createMinimalSenpiResourceLoader } from "./senpi/minimal-resource-loader"

function contextFingerprint(files: Array<{ path: string; content: string }>) {
  return files.map((file) => ({
    path: file.path,
    sha256: createHash("sha256").update(file.content).digest("hex"),
  }))
}

describe("project context parity", () => {
  test("#given Claude and AGENTS alternatives #when main and in-process loaders resolve context #then both return identical path and SHA lists", () => {
    const rootDir = mkdtempSync(join(tmpdir(), "senpi-task-context-parity-"))
    const agentDir = join(rootDir, "agent")
    const cwd = join(rootDir, "project")
    const claudeDir = join(cwd, ".claude")
    mkdirSync(agentDir, { recursive: true })
    mkdirSync(claudeDir, { recursive: true })
    writeFileSync(join(agentDir, "AGENTS.md"), "Global runtime context")
    writeFileSync(join(cwd, "AGENTS.md"), "Project AGENTS context")
    writeFileSync(join(claudeDir, "CLAUDE.md"), "Canonical project context")

    try {
      const mainFiles = loadProjectContextFiles({ cwd, agentDir })
      const inProcessFiles = createMinimalSenpiResourceLoader({
        runtime: createExtensionRuntime(),
        cwd,
        agentDir,
      }).getAgentsFiles().agentsFiles

      expect(mainFiles).toHaveLength(2)
      expect(contextFingerprint(inProcessFiles)).toEqual(contextFingerprint(mainFiles))
    } finally {
      rmSync(rootDir, { recursive: true, force: true })
    }
  })
})
