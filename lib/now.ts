/** Build-time "now" (cached, so pages stay static). Timeline "Now" = last build. */
export async function getBuildTime(): Promise<string> {
  'use cache'
  return new Date().toISOString()
}
