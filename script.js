(() => {
  const LS_KEY = 'premium_todo.tasks.v1'

  // Elements
  const form = document.getElementById('task-form')
  const input = document.getElementById('task-input')
  const list = document.getElementById('tasks')
  const filters = document.querySelectorAll('.filter')
  const countEl = document.getElementById('count')
  const clearBtn = document.getElementById('clear-completed')

  let tasks = []
  let filter = 'all'

  // Load from storage
  function load(){
    try{
      const raw = localStorage.getItem(LS_KEY)
      tasks = raw ? JSON.parse(raw) : []
    }catch(e){
      console.error('Failed to load tasks', e)
      tasks = []
    }
  }

  function save(){
    try{ localStorage.setItem(LS_KEY, JSON.stringify(tasks)) }catch(e){ console.error('Failed to save tasks', e) }
  }

  // Create a task object
  function createTask(text){
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2,6), text: text.trim(), completed:false, created: Date.now() }
  }

  // Render
  function render(){
    // filter tasks
    const visible = tasks.filter(t => filter === 'all' ? true : (filter === 'active' ? !t.completed : t.completed))

    // clear list
    list.innerHTML = ''

    visible.forEach(task => {
      const li = document.createElement('li')
      li.className = 'task enter' + (task.completed ? ' completed' : '')
      li.dataset.id = task.id

  const check = document.createElement('button')
  check.className = 'check' + (task.completed ? ' completed' : '')
  check.title = task.completed ? 'Mark as active' : 'Mark as completed'
  check.setAttribute('aria-pressed', String(task.completed))
  check.addEventListener('click', () => toggle(task.id))
  // SVG checkmark (animated via scale)
  check.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>`

      const text = document.createElement('div')
      text.className = 'text'
      text.textContent = task.text
      text.tabIndex = 0
      text.addEventListener('keydown', (e) => { if(e.key === 'Enter') toggle(task.id) })

      const actions = document.createElement('div')
      actions.className = 'actions'

      const del = document.createElement('button')
      del.className = 'del'
      del.title = 'Delete task'
      del.innerHTML = '✕'
      del.addEventListener('click', () => remove(task.id, li))

      actions.appendChild(del)

      li.appendChild(check)
      li.appendChild(text)
      li.appendChild(actions)

      // staggered animation delay for nicer entrance
      const idx = tasks.findIndex(t => t.id === task.id)
      li.style.animationDelay = (idx * 40) + 'ms'
      list.appendChild(li)
    })

    // update count
    const remaining = tasks.filter(t => !t.completed).length
    countEl.textContent = `${remaining} item${remaining !== 1 ? 's' : ''} left`

    // update clear button state
    const anyCompleted = tasks.some(t => t.completed)
    clearBtn.style.visibility = anyCompleted ? 'visible' : 'hidden'
  }

  // Add
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const txt = input.value
    if(!txt || !txt.trim()) return
    const task = createTask(txt)
    tasks.unshift(task)
    save()
    input.value = ''
    render()
    // focus on input for faster entry
    input.focus()
  })

  // Toggle complete
  function toggle(id){
    const i = tasks.findIndex(t => t.id === id)
    if(i === -1) return
    tasks[i].completed = !tasks[i].completed
    save()
    render()
  }

  // Remove with animation
  function remove(id, liEl){
    // add leave animation
    liEl.classList.add('leave')
    // remove after animation ends
    liEl.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id)
      save()
      render()
    }, { once: true })
  }

  // Filters
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      filters.forEach(b => b.setAttribute('aria-selected', String(b === btn)))
      filter = btn.dataset.filter
      render()
    })
  })

  clearBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed)
    save()
    render()
  })

  // keyboard shortcut: focus input with / and add with Esc to clear
  window.addEventListener('keydown', (e) => {
    if(e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    if(e.key === 'Escape') { input.value = ''; input.blur(); }
  })

  // Initialize
  load()
  render()

  // Card tilt effect
  const card = document.querySelector('.card')
  if(card){
    card.classList.add('tilt')
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      const rotY = (px - 0.5) * 10 // degrees
      const rotX = (0.5 - py) * 8
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`
      // move sheen subtly
      const sheen = card.querySelector('.sheen')
      if(sheen){ sheen.style.transform = `skewX(-20deg) translateX(${(px - 0.2) * 120}%)` }
    })
    card.addEventListener('mouseleave', () => {
      card.style.transform = ''
      const sheen = card.querySelector('.sheen')
      if(sheen){ sheen.style.transform = 'skewX(-20deg) translateX(-120%)' }
    })
  }

  // Expose for debug (optional)
  window._todo = { tasks, render, save }
})();
