param(
    [string]$OutputPath = (Join-Path $PSScriptRoot 'dist\LC100-ACM.exe')
)

$ErrorActionPreference = 'Stop'
$framework = if ([Environment]::Is64BitOperatingSystem) { 'Framework64' } else { 'Framework' }
$compiler = Join-Path $env:WINDIR "Microsoft.NET\$framework\v4.0.30319\csc.exe"
$target = [IO.Path]::GetFullPath($OutputPath)
[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
$icon = Join-Path $PSScriptRoot 'lc100.ico'
$source = Join-Path $PSScriptRoot 'Launcher.cs'

& $compiler /nologo /target:winexe /optimize+ /codepage:65001 /reference:System.Windows.Forms.dll "/win32icon:$icon" "/out:$target" $source
if ($LASTEXITCODE -ne 0) { throw 'Desktop launcher build failed.' }
Get-Item -LiteralPath $target
