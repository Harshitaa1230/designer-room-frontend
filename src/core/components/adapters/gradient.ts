export function gradientTokens(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [`gradient.${name}`, value]))
}
