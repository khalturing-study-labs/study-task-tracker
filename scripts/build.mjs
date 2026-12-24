import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const files = ['index.html','app.mjs','tasks.mjs','style.css']
mkdirSync('dist', { recursive:true })
for (const file of files) {
  if (file.endsWith('.mjs')) execFileSync(process.execPath,['--check','site/'+file])
  copyFileSync('site/'+file,'dist/'+file)
}
const html = readFileSync('dist/index.html','utf8')
for (const name of ['app.mjs','style.css']) {
  if (!html.includes('./'+name)) throw new Error('Missing link: '+name)
}
writeFileSync('dist/version.json', JSON.stringify({commit:process.env.GITHUB_SHA || 'local'}))
console.log('Готово: dist, версия', process.env.GITHUB_SHA || 'local')
