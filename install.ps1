# Map Explainer Agent Kit - one-command installer (Windows PowerShell)
#   irm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex
$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/Maliot100X/map-explainer-agent-kit.git"
$InstallDir = if ($env:INSTALL_DIR) { $env:INSTALL_DIR } else { "$HOME\map-explainer-agent-kit" }
$SkillDir = if ($env:SKILL_DIR) { $env:SKILL_DIR } else { "$HOME\.claude\skills\map-explainer" }

Write-Host "`n== Map Explainer Agent Kit installer" -ForegroundColor Cyan
foreach ($cmd in @("git","python","node","npm","ffmpeg")) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "$cmd is required but not found. Install it first (Node 18+, Python 3.10+, ffmpeg), then re-run." }
  Write-Host "  ok  $cmd"
}
if (Test-Path "$InstallDir\.git") { git -C $InstallDir pull --ff-only } else { git clone --depth 1 $RepoUrl $InstallDir }

Write-Host "`n== Installing skill -> $SkillDir" -ForegroundColor Cyan
New-Item -ItemType Directory -Force $SkillDir | Out-Null
Copy-Item -Recurse -Force "$InstallDir\skills\map-explainer\*" $SkillDir

Write-Host "`n== Creating voice environment" -ForegroundColor Cyan
if (-not (Test-Path "$SkillDir\voice-env\Scripts\python.exe")) { python -m venv "$SkillDir\voice-env" }
& "$SkillDir\voice-env\Scripts\python.exe" -m pip install -q --upgrade pip
& "$SkillDir\voice-env\Scripts\python.exe" -m pip install -q kokoro-onnx soundfile faster-whisper numpy scipy
& "$SkillDir\voice-env\Scripts\python.exe" -m pip uninstall -q -y hf-xet 2>$null

Write-Host "`n== Downloading Kokoro models" -ForegroundColor Cyan
New-Item -ItemType Directory -Force "$SkillDir\models" | Out-Null
if (-not (Test-Path "$SkillDir\models\kokoro-v1.0.onnx")) { Invoke-WebRequest "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx" -OutFile "$SkillDir\models\kokoro-v1.0.onnx" }
if (-not (Test-Path "$SkillDir\models\voices-v1.0.bin")) { Invoke-WebRequest "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin" -OutFile "$SkillDir\models\voices-v1.0.bin" }

Write-Host "`n== Installing Playwright" -ForegroundColor Cyan
Set-Location $InstallDir
if (-not (Test-Path package.json)) { npm init -y | Out-Null }
npm i --no-audit --no-fund playwright
npx playwright install chromium

Write-Host "`nDONE - Map Explainer is ready" -ForegroundColor Green
Write-Host "  Skill: $SkillDir"
Write-Host "  Kit:   $InstallDir"
Write-Host "  Or paste AGENT-PROMPT.md into your AI agent and let it do everything."
Write-Host "  Follow the author: https://x.com/CLAWRENAi"
