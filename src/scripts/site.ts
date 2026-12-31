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

const menus = document.querySelectorAll<HTMLDetailsElement>('[data-menu]')
const closeOtherMenus = (target: EventTarget | null) => {
  menus.forEach(menu => {
    if (menu.open && !(target instanceof Node && menu.contains(target))) menu.open = false
  })
}
document.addEventListener('click', event => closeOtherMenus(event.target))
document.addEventListener('focusin', event => closeOtherMenus(event.target))
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  menus.forEach(menu => {
    if (!menu.open) return
    menu.open = false
    menu.querySelector('summary')?.focus()
  })
})

const language = document.querySelector<HTMLAnchorElement>('[data-language-switch]')
function syncLanguage() {
  if (!language) return
  const link = new URL(language.href)
  link.hash = location.hash
  language.href = link.href
}
syncLanguage()
window.addEventListener('hashchange', syncLanguage)

document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach(button => {
  if (!navigator.clipboard?.writeText) return
  const feedback = button.querySelector<HTMLElement>('[role="status"]')
  let hide: number
  button.hidden = false
  button.addEventListener('click', async () => {
    if (!feedback) return
    try {
      await navigator.clipboard.writeText(button.dataset.copyEmail ?? '')
      feedback.textContent = button.dataset.success ?? ''
    } catch {
      feedback.textContent = button.dataset.error ?? ''
    }
    clearTimeout(hide)
    hide = window.setTimeout(() => { feedback.textContent = '' }, 2500)
  })
})
