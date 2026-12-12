param(
  [Parameter(Mandatory=$true)][string]$NodeDirectory,
  [string]$NpmCli = (Join-Path (Split-Path -Parent (Get-Command npm.cmd).Source) 'node_modules/npm/bin/npm-cli.js')
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$env:Path = "$NodeDirectory;$env:Path"
$node22 = Join-Path $NodeDirectory 'node.exe'
$version = & $node22 -p "process.versions.node"
if ($LASTEXITCODE -ne 0 -or $version -notmatch '^22\.') { throw 'Se requiere Node 22' }
$rootTemp = Join-Path ([IO.Path]::GetTempPath()) 'sangabriel-release'
$stage = Join-Path $rootTemp ([guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path "$stage/backend","$stage/frontend" -Force | Out-Null
if (!(Test-Path -LiteralPath "$root/frontend/build/index.html")) { throw 'Compila primero el frontend' }
foreach ($entry in @('server.js','package.json','package-lock.json','config','controllers','middleware','routes','utils')) {
  Copy-Item -LiteralPath "$root/backend/$entry" -Destination "$stage/backend" -Recurse
}
Copy-Item -LiteralPath "$root/frontend/build" -Destination "$stage/frontend" -Recurse
& $node22 $NpmCli ci --prefix "$stage/backend" --omit=dev --ignore-scripts --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { throw 'No se instalaron dependencias de producción' }
$zip = Join-Path $rootTemp 'san-gabriel.zip'
tar.exe -a -cf $zip -C $stage backend frontend
if ($LASTEXITCODE -ne 0) { throw 'No se generó el ZIP' }
$entries = tar.exe -tf $zip
if ($LASTEXITCODE -ne 0 -or $entries -notcontains 'frontend/build/index.html' -or $entries -notcontains 'backend/server.js') {
  throw 'El ZIP no contiene el frontend y backend esperados'
}
if ($entries | Where-Object { $_ -match '(^|/)(\.env[^/]*|\.git)(/|$)' }) { throw 'Material local encontrado en el ZIP' }
Get-FileHash -LiteralPath $zip -Algorithm SHA256
