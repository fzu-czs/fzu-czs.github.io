const root = document.documentElement
const preference = window.matchMedia('(prefers-color-scheme: dark)')

function currentTheme() {
  return root.dataset.theme ?? (preference.matches ? 'dark' : 'light')
}

const themeButton = document.querySelector<HTMLButtonElement>('[data-theme-toggle]')
if (themeButton) {
  const syncThemeButton = () => {
    const label = currentTheme() === 'dark' ? themeButton.dataset.lightLabel : themeButton.dataset.darkLabel
    themeButton.setAttribute('aria-label', label ?? '')
    themeButton.title = label ?? ''
  }
  themeButton.hidden = false
  syncThemeButton()
  themeButton.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem('academic-theme', next)
    } catch {
      // A per-page preference still works when storage is unavailable.
    }
    syncThemeButton()
  })
  preference.addEventListener('change', syncThemeButton)
}

const menu = document.querySelector<HTMLDetailsElement>('[data-mobile-nav]')
if (menu) {
  const summary = menu.querySelector('summary')
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false
      summary?.focus()
    }
  })
  document.addEventListener('click', event => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
  })
}
