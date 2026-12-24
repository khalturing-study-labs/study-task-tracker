import { execFileSync } from 'node:child_process'
import { arch, platform, release } from 'node:os'
import { appendFileSync } from 'node:fs'

const git = execFileSync('git', ['--version'], {encoding: 'utf8'}).trim()
const report = [
  '### Среда сборки',
  '- ОС: ' + platform() + ' ' + release() + ' (' + arch() + ')',
  '- Node.js: ' + process.version,
  '- Git: ' + git,
  '- Режим: ' + (process.env.RUNNER_ENVIRONMENT || 'local')
].join('\n')
console.log(report)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n')
if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Requires Node.js 22+')
if (process.env.GITHUB_ACTIONS && platform() !== 'linux') throw new Error('Expected Linux runner')
