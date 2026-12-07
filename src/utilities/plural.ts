/** Polish count + noun: 1 wpis, 2–4 wpisy, 5+ wpisów (12–14 wpisów). */
export const pluralPl = (n: number, one: string, few: string, many: string): string => {
  const word =
    n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many
  return `${n} ${word}`
}

export const postsCountPl = (n: number) => pluralPl(n, 'wpis', 'wpisy', 'wpisów')
