import type { Locale } from '../config'
import { en } from './en'
import { pl, type Dictionary } from './pl'

const dictionaries: Record<Locale, Dictionary> = { pl, en }

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale] ?? pl

export type { Dictionary }
