/** Build-time "now" (cached, so pages stay static). Used for the footer year. */
export async function getBuildTime(): Promise<string> {
  'use cache'
  return new Date().toISOString()
}
