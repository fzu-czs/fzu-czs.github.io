const area = document.querySelector<HTMLElement>('[data-publications]')
const form = area?.querySelector<HTMLFormElement>('[data-publication-filters]')

if (area && form) {
  const groups = Array.from(area.querySelectorAll<HTMLElement>('[data-publication-group]'))
  const emptyMessage = area.querySelector<HTMLElement>('[data-no-publications]')
  const count = form.querySelector<HTMLOutputElement>('[data-result-count]')
  const switchLanguage = document.querySelector<HTMLAnchorElement>('[data-language-switch]')
  const alternateUrl = switchLanguage?.href
  const chinese = document.documentElement.lang.startsWith('zh')
  const dimensions = ['year', 'kind', 'venue', 'ccf', 'status'] as const
  const query = form.elements.namedItem('q') as HTMLInputElement
  const selectors = dimensions.map(name => ({ name, control: form.elements.namedItem(name) as HTMLSelectElement })).filter(item => item.control)
  const normalize = (text: string) => text.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const entries = groups.map(group => ({
    group,
    papers: Array.from(group.querySelectorAll<HTMLElement>('[data-publication]')).map(paper => ({
      paper,
      searchable: normalize(paper.dataset.titleAuthors ?? ''),
    })),
  }))
  const download = form.querySelector<HTMLButtonElement>('[data-download-results]')
  download?.addEventListener('click', () => {
    const citations = entries.flatMap(({ papers }) => papers
      .filter(({ paper }) => !paper.hidden)
      .map(({ paper }) => paper.querySelector<HTMLElement>('[data-citation]')?.dataset.citation?.trim())
      .filter(Boolean))
    if (!citations.length) return
    const blob = new Blob([citations.join('\n\n') + '\n'], { type: 'application/x-bibtex;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `zhisheng-chen-${citations.length}.bib`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  })
  let urlUpdate: number | undefined

  const restoreFromUrl = () => {
    const params = new URLSearchParams(location.search)
    query.value = params.get('q') ?? ''
    selectors.forEach(({ name, control }) => {
      const value = params.get(name) ?? ''
      control.value = Array.from(control.options).some(option => option.value === value) ? value : ''
    })
  }

  const applyFilters = () => {
    const words = normalize(query.value).trim().split(/\s+/).filter(Boolean)
    let hits = 0
    entries.forEach(({ group, papers }) => {
      let groupHits = 0
      papers.forEach(({ paper, searchable }) => {
        const isMatch = words.every(word => searchable.includes(word))
          && selectors.every(({ name, control }) => !control.value || paper.dataset[name] === control.value)
        paper.hidden = !isMatch
        if (isMatch) groupHits += 1
      })
      group.hidden = groupHits === 0
      hits += groupHits
    })

    if (download) download.disabled = hits === 0
    if (count) count.textContent = chinese ? `${hits} 项成果` : `${hits} ${hits === 1 ? 'publication' : 'publications'}`
    if (emptyMessage) emptyMessage.hidden = hits !== 0

    const url = new URL(location.href)
    if (document.getElementById(url.hash.slice(1))?.hidden) url.hash = ''
    const input = [['q', query.value.trim()], ...selectors.map(({ name, control }) => [name, control.value])]
    input.forEach(([key, value]) => {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    })
    if (switchLanguage && alternateUrl) {
      const alternate = new URL(alternateUrl)
      alternate.search = url.search
      alternate.hash = url.hash
      switchLanguage.href = alternate.href
    }
    window.clearTimeout(urlUpdate)
    if (url.href !== location.href) {
      urlUpdate = window.setTimeout(() => history.replaceState(history.state, '', url), 250)
    }
  }

  restoreFromUrl()
  applyFilters()
  form.hidden = false
  form.addEventListener('input', applyFilters)
  form.addEventListener('submit', event => {
    event.preventDefault()
    applyFilters()
  })
  form.addEventListener('reset', () => window.setTimeout(applyFilters, 0))
  window.addEventListener('popstate', () => {
    window.clearTimeout(urlUpdate)
    restoreFromUrl()
    applyFilters()
  })
}

document.querySelectorAll<HTMLButtonElement>('[data-copy-bib]').forEach(button => {
  const status = button.parentElement?.querySelector<HTMLElement>('[data-copy-status]')
  let reset: number | undefined
  button.hidden = false
  button.addEventListener('click', async () => {
    if (!status || !button.dataset.citation) return
    let copied = false
    try {
      await navigator.clipboard.writeText(button.dataset.citation)
      copied = true
    } catch {}
    status.textContent = (copied ? button.dataset.copySuccess : button.dataset.copyError) ?? ''
    window.clearTimeout(reset)
    reset = window.setTimeout(() => { status.textContent = '' }, 3000)
  })
})
