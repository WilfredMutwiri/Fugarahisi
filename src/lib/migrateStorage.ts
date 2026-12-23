/**
 * One-time move of saved demo state from the app's earlier names
 * ("mifugohub-*", "malisho-*", "kundi-*") to "fugarahisi-*", so renaming the app doesn't
 * wipe anyone's demo data, login or language. Imported first in main.tsx,
 * before i18n or the store read storage.
 */
const KEYS = ['lang', 'demo-data-v2', 'session', 'settings']
const OLD_PREFIXES = ['kundi', 'malisho', 'mifugohub']

try {
  for (const k of KEYS) {
    for (const prefix of OLD_PREFIXES) {
      const oldKey = `${prefix}-${k}`
      const value = localStorage.getItem(oldKey)
      if (value === null) continue
      if (localStorage.getItem(`fugarahisi-${k}`) === null) localStorage.setItem(`fugarahisi-${k}`, value)
      localStorage.removeItem(oldKey)
    }
  }
} catch {
  // Storage unavailable (private mode, blocked): nothing to migrate.
}
