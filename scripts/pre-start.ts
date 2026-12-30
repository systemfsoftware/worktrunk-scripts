#!/usr/bin/env -S deno run --allow-read --allow-write --allow-run=git
import { createCommandRunner } from './lib/command.ts'
import { resolvePrimaryRepo } from './lib/git.ts'

async function linkSharedDir(
  name: string,
  worktreePath: string,
  primaryPath: string,
): Promise<boolean> {
  const src = `${primaryPath}/${name}`
  try {
    const s = await Deno.stat(src)
    if (!s.isDirectory) {
      console.log(`pre-start: no ${name} in primary, skipping symlink`)
      return false
    }
  } catch {
    console.log(`pre-start: no ${name} in primary, skipping symlink`)
    return false
  }
  const target = `${worktreePath}/${name}`
  try {
    const t = await Deno.lstat(target)
    if (!t.isSymlink) {
      console.log(`pre-start: ${target} is a real directory, leaving it`)
      return false
    }
  } catch {
    // missing — create
  }
  try {
    await Deno.remove(target)
  } catch {
    // ignore
  }
  await Deno.symlink(src, target)
  console.log(`pre-start: ${name} -> ${src}`)
  return true
}

async function main(args: string[] = Deno.args): Promise<void> {
  const worktreePath = args[0]
  if (!worktreePath) {
    console.error('worktree_path required')
    Deno.exit(1)
  }
  const run = createCommandRunner({})
  let primaryPath: string | null = args[1] ?? null
  if (!primaryPath) {
    try {
      primaryPath = await resolvePrimaryRepo(worktreePath, run)
    } catch {
      primaryPath = null
    }
  }
  await run('git', {
    args: ['-C', worktreePath, 'config', '--unset', 'extensions.relativeWorktrees'],
    stdout: 'null',
    stderr: 'null',
  })

  if (!primaryPath) {
    console.log('pre-start: running in primary repo (not a worktree) — done')
    return
  }
  await linkSharedDir('.repos', worktreePath, primaryPath)
  await linkSharedDir('.issues', worktreePath, primaryPath)
  await linkSharedDir('wiki', worktreePath, primaryPath)
}

if (import.meta.main) await main()
