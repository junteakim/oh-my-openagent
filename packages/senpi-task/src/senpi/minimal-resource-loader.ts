import type {
  ExtensionRuntime,
  LoadExtensionsResult,
  ResourceLoader,
} from "@code-yeongyu/senpi"
import { getAgentDir, loadProjectContextFiles } from "@code-yeongyu/senpi"

export type MinimalSenpiResourceLoaderOptions = {
  readonly runtime: ExtensionRuntime
  readonly cwd?: string
  readonly agentDir?: string
}

export function createMinimalSenpiResourceLoader(options: MinimalSenpiResourceLoaderOptions): ResourceLoader {
  const extensionsResult: LoadExtensionsResult = {
    extensions: [],
    errors: [],
    runtime: options.runtime,
  }
  const agentsFiles = options.cwd === undefined
    ? []
    : loadProjectContextFiles({
        cwd: options.cwd,
        agentDir: options.agentDir ?? getAgentDir(),
      })

  return {
    getExtensions() {
      return extensionsResult
    },
    getSkills() {
      return { skills: [], diagnostics: [] }
    },
    getPrompts() {
      return { prompts: [], diagnostics: [] }
    },
    getThemes() {
      return { themes: [], diagnostics: [] }
    },
    getAgentsFiles() {
      return { agentsFiles }
    },
    getSystemPrompt() {
      return undefined
    },
    getAppendSystemPrompt() {
      return []
    },
    extendResources() {},
    async reload() {},
  }
}
