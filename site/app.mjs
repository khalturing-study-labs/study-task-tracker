import { add, toggle, remove, visible, decode } from './tasks.mjs'

const $ = selector => document.querySelector(selector)
const storageKey = 'study-task-tracker.tasks.v1'
let tasks = []
let filter = 'all'
let removed
let storageOK = true
try {
  tasks = decode(localStorage.getItem(storageKey))
} catch {
  storageOK = false
  $('#warning').textContent = 'Хранилище недоступно. Изменения останутся только на этой странице.'
}
const now = new Date()
$('#today').textContent = now.toLocaleDateString('ru-RU', {day:'numeric', month:'long', year:'numeric'})

function save(next) {
  tasks = next
  if (storageOK) {
    try { localStorage.setItem(storageKey, JSON.stringify(tasks)) }
    catch { $('#warning').textContent = 'Не удалось сохранить изменения в браузере.' }
  }
  render()
}

function render() {
  const count = tasks.filter(t => t.done).length
  const p = tasks.length ? Math.round(count / tasks.length * 100) : 0
  $('#progress').textContent = tasks.length ? 'Выполнено ' + count + ' из ' + tasks.length : 'Здесь можно собрать планы на день'
  $('.ring').style.setProperty('--p', p + '%')
  $('#percent').textContent = p + '%'
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === filter))
  const list = visible(tasks, filter)
  $('#empty').hidden = list.length > 0
  $('#empty h2').textContent = !tasks.length ? 'С чего начнём?' : filter === 'open' ? 'Все задачи выполнены' : 'Пока нет выполненных задач'
  $('#empty p').textContent = !tasks.length ? 'Добавь первую задачу в форме выше.' : filter === 'open' ? 'Можно сделать перерыв.' : 'Отметь готовую задачу галочкой.'
  $('ul').replaceChildren()
  for (const task of list) {
    const li = document.createElement('li')
    li.innerHTML = '<label><input type="checkbox"><span><b></b><small class="meta"></small></span></label><button>×</button>'
    li.querySelector('b').textContent = task.title
    const box = li.querySelector('input')
    box.checked = task.done
    box.onchange = () => save(toggle(tasks,task.id))
    const meta = li.querySelector('small')
    const due = task.due && new Date(task.due + 'T00:00:00')
    const late = due && !task.done && due < new Date().setHours(0,0,0,0)
    meta.classList.toggle('late', Boolean(late))
    meta.textContent = [task.subject, due && (late ? 'Просрочено · ' : 'До ') + due.toLocaleDateString('ru-RU')].filter(Boolean).join(' · ')
    const del = li.querySelector('button')
    del.setAttribute('aria-label', 'Удалить: ' + task.title)
    del.onclick = () => {
      removed = { task, index: tasks.indexOf(task) }
      $('#undo').hidden = false
      save(remove(tasks, task.id))
    }
    $('ul').append(li)
  }
}

$('#undo button').onclick = () => {
  if (!removed) return
  const next = [...tasks]
  next.splice(removed.index, 0, removed.task)
  removed = undefined
  $('#undo').hidden = true
  filter = 'all'
  save(next)
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  filter = b.dataset.filter
  render()
})
$('#title').oninput = () => $('#title').setCustomValidity('')
$('form').onsubmit = e => {
  e.preventDefault()
  const title = $('#title')
  if (!title.value.trim()) {
    title.setCustomValidity('Введи название задачи')
    title.reportValidity()
    return
  }
  filter = 'all'
  save(add(tasks, title.value, crypto.randomUUID(), $('#subject').value, $('#due').value))
  e.target.reset()
  title.focus()
}
render()
