<#
  一条命令发版：构建自检 → 冒烟 → 升版本 → 发布 → 校验 registry → 推 GitHub

  注意：npm 从 2027 年 1 月起不再允许「bypass 2FA 的 granular token」直接发布，
  届时本脚本的发布步骤会失效。长期方案是 .github/workflows/publish.yml 的
  trusted publishing（打 tag 由 CI 用 OIDC 发布，不需要任何长期密钥）。
  在那之前，本脚本是能用且最省事的本地发布方式。

  用法：
    pwsh scripts/release.ps1                 发布当前版本号（不升）
    pwsh scripts/release.ps1 -Bump patch     先升 patch 再发
    pwsh scripts/release.ps1 -Bump minor
    pwsh scripts/release.ps1 -DryRun         跑到发布前停下，只看会做什么

  前置：
    仓库根目录放一个 .npm-token，里面只有一行 npm granular access token。
    该 token 必须勾选 "Bypass two-factor authentication"，否则 npm 会以
    EOTP 拒绝非交互发布（安全密钥/passkey 无法在命令行里确认）。
    这个文件已在 .gitignore 里，不要提交。
#>
param(
  [ValidateSet('', 'patch', 'minor', 'major')][string]$Bump = '',
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$repo = 'https://registry.npmjs.org/'
$pkg = (Get-Content package.json -Raw | ConvertFrom-Json).name
$tokenFile = Join-Path $root '.npm-token'
$rcFile = Join-Path $root '.npmrc.publish'

function Step($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }
function Fail($msg) { Write-Host "FAIL: $msg" -ForegroundColor Red; exit 1 }

# token 允许放在仓库根，也允许放在仓库的上一级（默认放上面，别让密钥进版本库）
$tokenFile = @(
  (Join-Path $root '.npm-token'),
  (Join-Path (Split-Path $root -Parent) '.npm-token')
) | Where-Object { Test-Path $_ } | Select-Object -First 1

# --- 0. 前置检查 -------------------------------------------------------------
Step '前置检查'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'node 不在 PATH 上' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Fail 'npm 不在 PATH 上' }
if (-not (Test-Path $tokenFile)) { Fail "缺少 $tokenFile（一行 granular token，需勾 Bypass 2FA）" }
$token = (Get-Content $tokenFile -Raw).Trim().Trim('"').Trim("'")
if (-not $token.StartsWith('npm_')) { Fail '.npm-token 内容不像 npm token' }
if ($token.Length -lt 30) { Fail '.npm-token 内容过短' }
Write-Host "token 已读取（长度 $($token.Length)，不回显）"

# --- 1. 构建自检 + 冒烟 ------------------------------------------------------
Step '构建'
& node build.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'build.mjs 自检未通过' }

Step '冒烟测试'
& node test/smoke.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'test/smoke.mjs 未通过' }

# --- 2. 升版本 ---------------------------------------------------------------
if ($Bump) {
  Step "升版本（$Bump）"
  & npm version $Bump --no-git-tag-version | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail 'npm version 失败' }
}
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
Write-Host "目标版本：$pkg@$version"

$published = & npm view "$pkg@$version" version --registry $repo 2>$null
if ($LASTEXITCODE -eq 0 -and $published) { Fail "$version 已经发布过，先升版本（-Bump patch）" }

if ($DryRun) {
  Step 'DryRun：到此为止，未发布'
  exit 0
}

# --- 3. 发布 -----------------------------------------------------------------
Step 'npm publish'
try {
  Set-Content -Path $rcFile -Value ("//registry.npmjs.org/:_authToken=" + $token) -NoNewline -Encoding ascii
  & npm publish --userconfig $rcFile --registry $repo
  if ($LASTEXITCODE -ne 0) { Fail 'npm publish 失败' }
}
finally {
  if (Test-Path $rcFile) { Remove-Item $rcFile -Force }
}

# --- 4. 校验 registry：latest / tarball / 校验和 -----------------------------
Step '校验 registry（新包要等 registry 处理，最多 3 分钟）'
$dist = $null
for ($i = 0; $i -lt 18; $i++) {
  Start-Sleep -Seconds 10
  try {
    $meta = Invoke-RestMethod -Uri "$($repo)$pkg" -TimeoutSec 20
    if ($meta.'dist-tags'.latest -eq $version -and $meta.versions.$version) {
      $dist = $meta.versions.$version.dist
      break
    }
  }
  catch { }
  Write-Host "  等待 registry … $((($i + 1) * 10))s"
}
if (-not $dist) { Fail "registry 上没等到 $version" }

$tmp = Join-Path $env:TEMP "npm-verify-$version.tgz"
Invoke-WebRequest -Uri $dist.tarball -OutFile $tmp -TimeoutSec 60 -UseBasicParsing
$sha1 = (Get-FileHash $tmp -Algorithm SHA1).Hash.ToLower()
Remove-Item $tmp -Force
if ($sha1 -ne $dist.shasum) { Fail "tarball 校验和不符：$sha1 vs $($dist.shasum)" }
Write-Host "latest = $version，tarball 可下载，校验和一致" -ForegroundColor Green

# --- 5. 提交并推送 -----------------------------------------------------------
Step 'git 提交与推送'
& git add -A
& git -c user.name="山岚" -c user.email="charles-fin-leo-mc@users.noreply.github.com" commit -q -m "release: v$version"
if ($LASTEXITCODE -ne 0) { Write-Host '没有可提交的改动，跳过 commit' -ForegroundColor Yellow }
& git push origin main
if ($LASTEXITCODE -ne 0) { Fail 'git push 失败（检查代理设置）' }

Step "完成：$pkg@$version"
