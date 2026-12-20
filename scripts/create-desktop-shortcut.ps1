$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$iconPath = Join-Path $root 'public/opolab-fire.ico'
$bitmap = [System.Drawing.Bitmap]::new((Join-Path $root 'public/icon-192.png'))
$icon = [System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
$stream = [System.IO.File]::Create($iconPath)
try { $icon.Save($stream) } finally { $stream.Dispose(); $icon.Dispose(); $bitmap.Dispose() }
$desktop = [Environment]::GetFolderPath('DesktopDirectory')
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop 'OpoLab.lnk'))
$shortcut.TargetPath = (Get-Command powershell.exe).Source
$shortcut.Arguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + (Join-Path $PSScriptRoot 'open-desktop.ps1') + '"'
$shortcut.WorkingDirectory = $root
$shortcut.IconLocation = $iconPath + ',0'
$shortcut.Description = 'Abrir OpoLab · Fire Service Academy'
$shortcut.Save()
Get-Item (Join-Path $desktop 'OpoLab.lnk') | Select-Object FullName,Length
