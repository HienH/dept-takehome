/** True while a process with this id exists. */
export function isRunning(pid: number): boolean {
  try {
    // Signal 0 checks the process exists without touching it.
    process.kill(pid, 0)
    return true
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === "ESRCH") return false
    // It exists but belongs to another user.
    if (code === "EPERM") return true
    throw error
  }
}
