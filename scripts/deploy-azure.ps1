param([Parameter(Mandatory=$true)][string]$ZipPath)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root '.env.azure.app.json'
if (!(Test-Path -LiteralPath $source)) { throw 'Inicializa el esquema y genera la configuración local primero' }
$zip = (Resolve-Path -LiteralPath $ZipPath).Path
$expected = Get-Content -LiteralPath $source -Raw | ConvertFrom-Json
if ($expected.DB_HOST -ne 'mysql-sangabriel-dev.mysql.database.azure.com' -or
    $expected.DB_USER -ne 'sg_runtime' -or $expected.DB_NAME -ne 'san_gabriel' -or
    $expected.DB_SSL -ne 'true' -or !$expected.DB_PASSWORD -or $expected.JWT_SECRET.Length -lt 32) {
  throw 'Configuración de Azure incompleta o inesperada'
}
$safeSettings = @{}
foreach ($key in @('DB_HOST','DB_PORT','DB_NAME','DB_USER','DB_PASSWORD','DB_SSL','JWT_SECRET')) {
  $safeSettings[$key] = [string]$expected.$key
}
$safeSettings.NODE_ENV = 'production'
$safeSettings.AZURE_STORAGE_ACCOUNT = 'stsangabrieldev'
$safeSettings.WEBSITE_RUN_FROM_PACKAGE = '1'
$safeSettings.SCM_DO_BUILD_DURING_DEPLOYMENT = 'false'
$app = @('-g','rg-sangabriel-dev','-n','app-sangabriel-dev','--only-show-errors')
$temporary = [IO.Path]::GetTempFileName()
try {
  [IO.File]::WriteAllText($temporary, ($safeSettings | ConvertTo-Json -Compress))
  az webapp config appsettings set @app --settings "@$temporary" -o none
  if ($LASTEXITCODE -ne 0) { throw 'Azure no guardó la configuración' }
} finally {
  Remove-Item -LiteralPath $temporary -ErrorAction SilentlyContinue
}
az webapp config set @app --startup-file 'node backend/server.js' -o none
if ($LASTEXITCODE -ne 0) { throw 'Azure no guardó el comando de inicio' }
az webapp deploy @app --src-path $zip --type zip --async false --track-status false -o none
if ($LASTEXITCODE -ne 0) { throw 'El despliegue ZIP no se completó' }
az webapp show @app --query '{host:defaultHostName,https:httpsOnly,state:state}' -o json
