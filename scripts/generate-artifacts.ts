#!/usr/bin/env -S deno run --allow-read --allow-run --allow-env
import { exists } from '@std/fs'
import { denoCommand } from './lib/command.ts'

async function generateArtifacts(worktreePath: string): Promise<void> {
  console.log('generate-artifacts: generating build artifacts...')
  let cmd: Deno.Command
  if (await exists(`${worktreePath}/pnpm-lock.yaml`)) {
    cmd = denoCommand('corepack', { args: ['pnpm', 'build'], cwd: worktreePath })
  } else if (await exists(`${worktreePath}/package-lock.json`)) {
    cmd = denoCommand('npm', { args: ['run', 'build'], cwd: worktreePath })
  } else if (await exists(`${worktreePath}/yarn.lock`)) {
    cmd = denoCommand('yarn', { args: ['build'], cwd: worktreePath })
  } else if (await exists(`${worktreePath}/bun.lock`)) {
    cmd = denoCommand('bun', { args: ['run', 'build'], cwd: worktreePath })
  } else if (await exists(`${worktreePath}/Cargo.toml`)) {
    cmd = denoCommand('cargo', { args: ['build'], cwd: worktreePath })
  } else if (await exists(`${worktreePath}/go.mod`)) {
    cmd = denoCommand('go', { args: ['build', './...'], cwd: worktreePath })
  } else {
    console.log('generate-artifacts: no recognized build system, skipping')
    console.log('generate-artifacts: done')
    return
  }
  const { code } = await cmd.output()
  if (code !== 0) {
    console.error(`generate-artifacts: build exited ${code}`)
    Deno.exit(code)
  }
  console.log('generate-artifacts: done')
}

if (import.meta.main) {
  const p = Deno.args[0]
  if (!p) {
    console.error('worktree_path required')
    Deno.exit(1)
  }
  await generateArtifacts(p!)
}
