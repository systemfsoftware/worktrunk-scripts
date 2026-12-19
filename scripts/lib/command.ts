const LOADER_ENV_PREFIXES = ['LD_', 'DYLD_']

function sanitizedEnv(): Record<string, string> | null {
  let env: Record<string, string>
  try {
    env = Deno.env.toObject()
  } catch (err) {
    if (err instanceof Deno.errors.NotCapable) return null
    throw err
  }
  for (const name of Object.keys(env)) {
    if (LOADER_ENV_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      delete env[name]
    }
  }
  return env
}

export function denoCommand(
  program: string,
  options: Omit<Deno.CommandOptions, 'env' | 'clearEnv'> = {},
): Deno.Command {
  const env = sanitizedEnv()
  if (!env) return new Deno.Command(program, options)
  return new Deno.Command(program, { ...options, env, clearEnv: true })
}
