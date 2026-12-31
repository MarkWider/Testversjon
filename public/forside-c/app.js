const navigation = document.querySelector('.navigation')
const groups = [...navigation.querySelectorAll('details')]

groups.forEach((group) => {
  group.addEventListener('toggle', () => {
    if (group.open) groups.filter((other) => other !== group).forEach((other) => { other.open = false })
  })
})

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  const open = groups.find((group) => group.open)
  if (open) {
    open.open = false
    open.querySelector('summary').focus()
  }
})

document.addEventListener('click', (event) => {
  if (!navigation.contains(event.target) && !event.target.closest('[data-open]')) {
    groups.forEach((group) => { group.open = false })
  }
})

document.querySelectorAll('[data-open]').forEach((link) => {
  link.addEventListener('click', () => {
    const group = document.getElementById(link.dataset.open)
    group.open = true
    group.querySelector('summary').focus({ preventScroll: true })
  })
})
