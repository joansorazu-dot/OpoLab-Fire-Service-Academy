$ErrorActionPreference = 'Stop'
try {
  $address = 'http://127.0.0.1:4178/'
  $running = $false
  try {
    $health = Invoke-WebRequest -Uri ($address + '__opolab_health') -TimeoutSec 2 -UseBasicParsing
    $running = $health.Content -eq 'OpoLab-desktop'
  } catch {}
  if (-not $running) {
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $server = Join-Path $PSScriptRoot 'desktop-server.mjs'
    Start-Process -FilePath $node -ArgumentList ('"' + $server + '"') -WindowStyle Hidden
    for ($i=0; $i -lt 30; $i++) {
      Start-Sleep -Milliseconds 200
      try {
        $health = Invoke-WebRequest -Uri ($address + '__opolab_health') -TimeoutSec 1 -UseBasicParsing
        if ($health.Content -eq 'OpoLab-desktop') { $running = $true; break }
      } catch {}
    }
    if (-not $running) { throw 'No se pudo iniciar OpoLab. El puerto 4178 puede estar ocupado.' }
  }
  Start-Process $address
} catch {
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.MessageBox]::Show($_.Exception.Message,'OpoLab') | Out-Null
}
