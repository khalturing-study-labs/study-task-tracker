export function add(tasks, text, id, subject = "", due = "") {
  const title = text.trim()
  if (!title || title.length > 120) throw new Error('Введи задачу от 1 до 120 символов')
  return [...tasks, { id, title, subject: subject.trim(), due, done: false }]
}

export function toggle(tasks, id) {
  return tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
}

export function remove(tasks, id) {
  return tasks.filter(t => t.id !== id)
}

export function visible(tasks, filter) {
  return tasks.filter(t => filter === 'all' || t.done === (filter === 'done'))
}

export function decode(raw) {
  const data = JSON.parse(raw ?? '[]')
  if (!Array.isArray(data) || !data.every(t => t && typeof t.id === 'string' &&
    typeof t.done === 'boolean' && typeof t.title === 'string')) throw new Error('Invalid data')
  return data
}

