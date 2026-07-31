import { createExtensionRuntime, type ResourceLoader } from "@code-yeongyu/senpi"

import { createMinimalSenpiResourceLoader } from "../../senpi/minimal-resource-loader"

// CHILD EXTENSION SUPPRESSION.
//
// The child MUST NOT re-load the parent agentDir's extensions (that would re-run omo-senpi
// itself inside the child, duplicating tools / MCP / component state). DefaultResourceLoader
// cannot deliver zero side effects: loadFinalExtensionSet() loads and EXECUTES path + builtin
// extension factories BEFORE `extensionsOverride` is applied (senpi core/resource-loader.ts:523),
// so an override only empties an already-executed result - the factories still RAN.
//
// Therefore the child uses a minimal senpi-task-owned ResourceLoader that returns an EMPTY
// extensions result and never touches extension discovery.
//
// Children run WITHOUT senpi builtin extensions (no compaction / goal / todo tools inside children);
// the core read/bash/edit tools plus injected customTools remain. Native project context is the one
// resource family retained so in-process and RPC children receive the same cwd-scoped instructions.
export type ChildResourceLoaderOptions = {
  readonly cwd: string
  readonly agentDir?: string
}

export function createChildResourceLoader(options: ChildResourceLoaderOptions): ResourceLoader {
  return createMinimalSenpiResourceLoader({
    runtime: createExtensionRuntime(),
    cwd: options.cwd,
    ...(options.agentDir !== undefined && { agentDir: options.agentDir }),
  })
}
