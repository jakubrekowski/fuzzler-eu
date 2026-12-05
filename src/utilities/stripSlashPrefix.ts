/**
 * Components render a `// ` label prefix themselves. Editors often type it too
 * ("// limit miejsc: 120"), which used to print "// // limit…". Strip it once.
 */
export const stripSlashPrefix = (text?: string | null): string =>
  (text ?? '').replace(/^\s*\/\/\s*/, '')
