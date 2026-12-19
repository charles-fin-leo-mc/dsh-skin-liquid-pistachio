<#
  发版：升版本 → 提交 → 打 tag → 推上去，剩下的交给 GitHub Actions（trusted publishing）

  用法：
    pwsh scripts/release.ps1 -Bump patch     升 patch 并发版（最常用）
    pwsh scripts/release.ps1 -Bump minor
    pwsh scripts/release.ps1 -Version 2.0.0  指定版本号
    pwsh scripts/release.ps1 -DryRun         只打印会做什么，不动仓库也不发版

  为什么是打 tag：npm 从 2027 年 1 月起不再允许 bypass-2FA token 直接发布。
  .github/workflows/publish.yml 用 OIDC 换取一次次性令牌，不需要任何长期密钥，
  也不再需要 .npm-token。本脚本不含任何密钥。
#>
param(
  [ValidateSet('', 'patch', 'minor', 'major')][string]$Bump = '',
  [string]$Version = '',
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

$pkg = (Get-Content package.json -Raw | ConvertFrom-Json).name
$repo = 'https://registry.npmjs.org/'
$api = 'https://api.github.com/repos/charles-fin-leo-mc/dsh-skin-liquid-pistachio'

function Step($m) { Write-Host "`n== $m" -ForegroundColor Cyan }
function Fail($m) { Write-Host "FAIL: $m" -ForegroundColor Red; exit 1 }

# GitHub 直连时通时不通。直连失败就改走 Windows 设置里的系统代理重试一次，
# 免得一次连接重置把已经提交好的发版卡在半路（提交在本地、tag 还没建）。
function Get-SystemProxy {
  $k = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue
  if (-not $k -or $k.ProxyEnable -ne 1 -or -not $k.ProxyServer) { return $null }
  $server = ($k.ProxyServer -split ';')[0] -replace '^[a-z]+=', ''
  if ($server -notmatch '^\w+://') { $server = "http://$server" }
  return $server
}
$script:proxy = Get-SystemProxy

function Invoke-Git([string[]]$gitArgs) {
  & git @gitArgs 2>&1 | Out-Null
  if ($LASTEXITCODE -eq 0) { return $true }
  if (-not $script:proxy) { return $false }
  Write-Host "  直连不通，改走系统代理 $($script:proxy) 重试" -ForegroundColor Yellow
  & git -c "http.proxy=$($script:proxy)" -c "https.proxy=$($script:proxy)" @gitArgs 2>&1 | Out-Null
  return ($LASTEXITCODE -eq 0)
}

if (-not $Bump -and -not $Version) { Fail '需要 -Bump patch|minor|major 或 -Version x.y.z' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'node 不在 PATH 上' }

# 只要求不在别的工作分支上；未提交的改动会被一起收进这次发版提交，
# 所以把将要提交的内容打出来，避免把临时文件带进去。
if ((& git rev-parse --abbrev-ref HEAD) -ne 'main') { Fail '不在 main 分支上' }
$pending = & git status --short
if ($pending) {
  Write-Host "`n将要一并提交的改动：" -ForegroundColor Yellow
  $pending | ForEach-Object { Write-Host "  $_" }
}

Step '构建自检'
& node build.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'build.mjs 未通过' }

Step '冒烟测试'
& node test/smoke.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'test/smoke.mjs 未通过' }

Step '选择器回归'
& node test/selectors.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'test/selectors.mjs 未通过' }

Step '悬停卡回归'
& node test/hovercard.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'test/hovercard.mjs 未通过' }

Step '语言回归'
& node test/language.mjs | Out-Null
if ($LASTEXITCODE -ne 0) { Fail 'test/language.mjs 未通过' }

Step '确定版本'
# 版本号先算出来，DryRun 时不去改 package.json（改了会把工作区弄脏）
$cur = (Get-Content package.json -Raw | ConvertFrom-Json).version
$parts = $cur.Split('.')
if ($Version) {
  $ver = $Version
} else {
  $major = [int]$parts[0]; $minor = [int]$parts[1]; $patch = [int]($parts[2] -replace '-.*$', '')
  switch ($Bump) {
    'major' { $major++; $minor = 0; $patch = 0 }
    'minor' { $minor++; $patch = 0 }
    'patch' { $patch++ }
  }
  $ver = "$major.$minor.$patch"
}
$tag = "v$ver"
Write-Host "$pkg：$cur -> $ver"

$already = & npm view "$pkg@$ver" version --registry $repo 2>$null
if ($LASTEXITCODE -eq 0 -and $already) { Fail "$ver 已经发布过" }

if ($DryRun) { Step "DryRun：将升到 $ver、提交、打 tag $tag 并推送；到此为止"; exit 0 }

# 手工已经把版本号改到位时（-Version 与当前一致），npm version 会以
# "Version not changed" 失败退出，这里直接跳过写入。
if ($cur -eq $ver) {
  Write-Host "package.json 已经是 $ver，跳过版本号写入"
} else {
  & npm version $ver --no-git-tag-version | Out-Null
  if ($LASTEXITCODE -ne 0) { Fail '写入版本号失败' }
}

Step '提交并推送'
& git add -A
& git -c user.name="charles-fin-leo-mc" -c user.email="charles-fin-leo-mc@users.noreply.github.com" commit -q -m "release: $tag"
if (-not (Invoke-Git @('push', 'origin', 'main'))) { Fail 'git push 失败（直连与系统代理都不通）' }

Step "打 tag $tag 并推送（触发 CI 发布）"
& git tag -a $tag -m $tag
if (-not (Invoke-Git @('push', 'origin', $tag))) { Fail 'git push tag 失败（直连与系统代理都不通）' }

Step '等待 GitHub Actions 发布'
$headers = @{ 'User-Agent' = 'dsh-release'; 'Accept' = 'application/vnd.github+json' }
$web = @{ TimeoutSec = 20 }
if ($script:proxy) { $web.Proxy = $script:proxy }
$run = $null
for ($i = 0; $i -lt 20; $i++) {
  Start-Sleep -Seconds 10
  try {
    $runs = Invoke-RestMethod -Uri "$api/actions/runs?per_page=5" -Headers $headers @web
    $run = $runs.workflow_runs | Where-Object { $_.head_branch -eq $tag -and $_.name -eq 'publish' } | Select-Object -First 1
  } catch { }
  if ($run -and $run.status -eq 'completed') { break }
  Write-Host "  等待 workflow … $((($i + 1) * 10))s"
}
if (-not $run) { Fail '没找到对应的 workflow 运行' }
if ($run.conclusion -ne 'success') {
  Fail "workflow 失败（$($run.conclusion)）：$($run.html_url)"
}
Write-Host "workflow 成功：$($run.html_url)" -ForegroundColor Green

Step '校验 registry'
for ($i = 0; $i -lt 18; $i++) {
  try {
    $meta = Invoke-RestMethod -Uri "$($repo)$pkg" -TimeoutSec 20
    if ($meta.'dist-tags'.latest -eq $ver) { break }
  } catch { }
  Start-Sleep -Seconds 10
}
if ($meta.'dist-tags'.latest -ne $ver) { Fail "registry latest 仍是 $($meta.'dist-tags'.latest)" }
$dist = $meta.versions.$ver.dist
$tmp = Join-Path $env:TEMP "npm-verify-$ver.tgz"
Invoke-WebRequest -Uri $dist.tarball -OutFile $tmp -TimeoutSec 60 -UseBasicParsing
$sha1 = (Get-FileHash $tmp -Algorithm SHA1).Hash.ToLower()
Remove-Item $tmp -Force
if ($sha1 -ne $dist.shasum) { Fail 'tarball 校验和不符' }

Step "完成：$pkg@$ver（latest 已指向它，provenance 已附）"
