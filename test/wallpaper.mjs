// 壁纸渲染回归：小尺寸跑一遍，保证管线不崩、输出可复现。
// 渲染器是确定性的（噪声走哈希、无随机源），同一份参数两次输出必须逐字节相同，
// 这样改了构图/配色能直接 diff 出差异，而不是"看着差不多"。
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const script = join(ROOT, 'scripts', 'wallpaper.mjs')

function render(outDir) {
  execFileSync(process.execPath, [script, '--size', '320x180', '--palette', 'sakura', '--out', outDir], {
    stdio: 'ignore',
  })
  const file = join(outDir, 'liquid-sakura-320x180.png')
  const bytes = readFileSync(file)
  return { file, bytes }
}

const failures = []
function check(name, ok, detail) {
  if (!ok) failures.push(`${name}${detail ? '：' + detail : ''}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : ' -> ' + detail}`)
}

const dirA = mkdtempSync(join(tmpdir(), 'wp-a-'))
const dirB = mkdtempSync(join(tmpdir(), 'wp-b-'))
try {
  const a = render(dirA)
  const b = render(dirB)

  check('输出文件非空', a.bytes.length > 1000, `${a.bytes.length} 字节`)
  check('PNG 魔数正确', a.bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a', a.bytes.subarray(0, 8).toString('hex'))
  check('宽高写在 IHDR 里', a.bytes.readUInt32BE(16) === 320 && a.bytes.readUInt32BE(20) === 180, `${a.bytes.readUInt32BE(16)}x${a.bytes.readUInt32BE(20)}`)

  const hashA = createHash('sha256').update(a.bytes).digest('hex')
  const hashB = createHash('sha256').update(b.bytes).digest('hex')
  check('同一参数两次渲染逐字节一致', hashA === hashB, `${hashA.slice(0, 12)} vs ${hashB.slice(0, 12)}`)
} finally {
  rmSync(dirA, { recursive: true, force: true })
  rmSync(dirB, { recursive: true, force: true })
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n壁纸用例全部通过')
