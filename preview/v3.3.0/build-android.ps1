param([Parameter(Mandatory=$true)][string]$SdkPath,[Parameter(Mandatory=$true)][string]$JavaPath,[Parameter(Mandatory=$true)][string]$GradlePath,[switch]$Release)
$ErrorActionPreference='Stop'
# Sync web assets from the repository root first (Reader 3.3.10).
$repoRoot=Resolve-Path (Join-Path $PSScriptRoot '../..')
& node (Join-Path $PSScriptRoot 'sync-android-web.cjs') --root $repoRoot --dest (Join-Path $PSScriptRoot 'web')
if($LASTEXITCODE -ne 0){throw 'Web asset sync failed'}
if($Release -and (-not $env:LDS_UPLOAD_KS -or -not $env:LDS_UPLOAD_PW -or -not $env:LDS_UPLOAD_ALIAS)){
  throw 'Release AAB needs LDS_UPLOAD_KS, LDS_UPLOAD_PW and LDS_UPLOAD_ALIAS. Keep the key and passwords out of GitHub and chat.'
}
$project=Join-Path $env:TEMP ('lds-v330-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $project | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'android/*') $project -Recurse -Force
$www=Join-Path $project 'app/src/main/assets/www'
New-Item -ItemType Directory -Force $www | Out-Null
Get-ChildItem (Join-Path $PSScriptRoot 'web') | Where-Object { $_.Name -ne 'qa' } | Copy-Item -Destination $www -Recurse -Force
if($SdkPath -match '[^\x00-\x7F]'){throw 'Use an ASCII SDK path (copy platform android-36; link build-tools/platform-tools/licenses if needed).'}
[IO.File]::WriteAllText((Join-Path $project 'local.properties'),'sdk.dir='+$SdkPath.Replace('\','/'))
$env:JAVA_HOME=$JavaPath
$aapt=Join-Path $SdkPath 'build-tools/36.0.0/aapt2.exe'
$task=if($Release){'bundleRelease'}else{'assembleDebug'}
& $GradlePath -p $project "-Pandroid.aapt2FromMavenOverride=$aapt" $task --no-daemon --console plain
if($LASTEXITCODE -ne 0){throw 'Android build failed'}
$dist=Join-Path $PSScriptRoot 'dist';New-Item -ItemType Directory -Force $dist | Out-Null
if($Release){
  Copy-Item (Join-Path $project 'app/build/outputs/bundle/release/app-release.aab') (Join-Path $dist 'lds-scripture-release.aab') -Force
}else{
  Copy-Item (Join-Path $project 'app/build/outputs/apk/debug/app-debug.apk') (Join-Path $dist 'lds-scripture-preview.apk') -Force
}
Write-Output $dist
