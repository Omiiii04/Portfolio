export function chapterPages(section: HTMLElement) {
  const spread = section.querySelector<HTMLElement>('.spread')!
  const body = spread.firstElementChild as HTMLElement
  const entries = Array.from(body.querySelectorAll<HTMLElement>('[data-entry]'))
  const counter = spread.querySelector<HTMLElement>('.turns span')
  let groups: HTMLElement[][] = []
  let index = 0

  function display(items: HTMLElement[]) {
    for (const entry of entries) entry.hidden = !items.includes(entry)
    body.classList.toggle('single-project', items.length === 1 && body.matches('.gallery-body'))
  }

  function show(page: number) {
    index = page
    display(groups[index])
    spread.classList.toggle('paginated', groups.length > 1)
    if (counter) counter.textContent = (index + 1) + ' / ' + groups.length
    body.classList.remove('reading')
    body.scrollTop = 0
    body.classList.toggle('reading', body.scrollHeight > body.clientHeight + 1)
  }

  // Measure the real card with its heading and actions at its final width.
  // Only a single indivisible entry may need its own scroll range.
  function measure(anchor?: HTMLElement) {
    spread.classList.add('measuring')
    const style = getComputedStyle(spread)
    const room = spread.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    let group: HTMLElement[] = []
    groups = [group]
    for (const entry of entries) {
      display([...group, entry])
      if (group.length && body.getBoundingClientRect().height > room) {
        group = []
        groups.push(group)
      }
      group.push(entry)
    }
    spread.classList.remove('measuring')
    show(anchor ? locate(anchor) : 0)
  }

  function locate(target: HTMLElement) {
    return Math.max(0, groups.findIndex((items) => items.some((el) => el.contains(target))))
  }

  function reset() {
    body.classList.remove('reading')
    display(entries)
    spread.classList.remove('paginated')
    spread.removeAttribute('style')
    section.inert = false
    body.scrollTop = 0
  }

  return {
    section, spread, body, measure, show, locate, reset,
    get index() { return index },
    get count() { return groups.length },
    get first() { return groups[index]?.[0] },
  }
}
