import test from 'node:test'
import assert from 'node:assert/strict'
import { add, toggle, remove, visible, decode } from '../site/tasks.mjs'

const initial = add([], '  Сделать отчёт ', 'a', ' Физика ', '2027-01-12')
const items = add(initial, 'Сдать проект', 'b')
test('Сохраняются название, предмет и срок', () => {
  assert.deepEqual(initial[0], {id:'a',title:'Сделать отчёт',subject:'Физика',due:'2027-01-12',done:false})
})
test('Пустое название отклоняется', () => assert.throws(() => add([], '   ', 'x')))
test('Название ограничено 120 символами', () => assert.throws(() => add([], 'x'.repeat(121), 'x')))
test('Добавление не изменяет исходный список', () => assert.equal(initial.length, 1))
test('Выполненную задачу можно вернуть в работу', () => {
  assert.deepEqual(toggle(toggle(items,'b'),'b'), items)
})
test('Фильтры разделяют задачи по статусу', () => {
  const data = toggle(items,'a')
  assert.equal(visible(data,'done')[0].id, 'a')
  assert.deepEqual(visible(data,'open'), [items[1]])
  assert.deepEqual(visible(data,'all'), data)
})
test('Удаляется только выбранная задача', () => assert.deepEqual(remove(items,'b'), initial))
test('Данные читаются после сохранения', () => assert.deepEqual(decode(JSON.stringify(items)), items))
test('Для первого запуска доступен пустой список', () => assert.deepEqual(decode(null), []))
test('Повреждённая запись отклоняется', () => assert.throws(() => decode('[{}]')))
