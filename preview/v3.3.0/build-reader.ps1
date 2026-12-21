param([Parameter(Mandatory=$true)][string]$SdkPath,[Parameter(Mandatory=$true)][string]$JavaPath,[Parameter(Mandatory=$true)][string]$GradlePath)
$ErrorActionPreference='Stop'
$project=Join-Path $env:TEMP ('lds-v330-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory $project | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'android/*') $project -Recurse -Force
$www=Join-Path $project 'app/src/main/assets/www'
New-Item -ItemType Directory -Force $www | Out-Null
& robocopy.exe (Join-Path $PSScriptRoot 'web') $www /E /XD qa /R:3 /W:1 /NFL /NDL /NJH /NJS
if($LASTEXITCODE -ge 8){throw 'Assets copy failed'}
# Use an ASCII SDK path. Copy platforms/android-36 when its original path contains non-ASCII characters.
if($SdkPath -match '[^\x00-\x7F]'){throw 'Use an ASCII SDK path (copy platform android-36; link build-tools/platform-tools/licenses if needed).'}
[IO.File]::WriteAllText((Join-Path $project 'local.properties'),'sdk.dir='+$SdkPath.Replace('\','/'))
$env:JAVA_HOME=$JavaPath
$aapt=Join-Path $SdkPath 'build-tools/36.0.0/aapt2.exe'

$cfg=Join-Path $project 'app/build.gradle'
$gradle=[IO.File]::ReadAllText($cfg).Replace('applicationId "com.lds.scripture"','applicationId "com.lds.scripture.reader"').Replace('versionCode 30307','versionCode 30309').Replace('versionName "3.3.0"','versionName "3.3.2"')
if(!$gradle.Contains('applicationId "com.lds.scripture.reader"')){throw 'Unexpected app ID'}
[IO.File]::WriteAllText($cfg,$gradle)
$label=Join-Path $project 'app/src/main/res/values/strings.xml'
[IO.File]::WriteAllText($label,[IO.File]::ReadAllText($label).Replace('LDS 경전 한영','다국어 경전 3'))
$dir=Join-Path $HOME 'LDS-Signing'
$env:LDS_UPLOAD_KS=Join-Path $dir 'reader.p12'
$env:LDS_UPLOAD_ALIAS='reader'
$pw=Join-Path $dir 'reader.dpapi'
if(!(Test-Path $dir)){throw "Restore the original reader signing key and password before building."}
try {
 $secure=Get-Content $pw | ConvertTo-SecureString
 $env:LDS_UPLOAD_PW=[Net.NetworkCredential]::new('reader',$secure).Password
$certInfo= & "$JavaPath/bin/keytool.exe" -list -keystore $env:LDS_UPLOAD_KS -alias reader -storepass:env LDS_UPLOAD_PW
 if($LASTEXITCODE -or !($certInfo -match "AF:F3:03:A3:D2:9F:A7:C9:88:C2:60:EC:34:8F:30:09:0F:84:54:46:34:D3:6D:39:63:41:6E:85:51:BA:F2:AB")){throw "Wrong or missing reader certificate"}
& $GradlePath -p $project "-Pandroid.aapt2FromMavenOverride=$aapt" assembleRelease --no-daemon --console plain
if($LASTEXITCODE -ne 0){throw 'Android build failed'}
$dist=Join-Path $PSScriptRoot 'dist';New-Item -ItemType Directory -Force $dist | Out-Null
Copy-Item (Join-Path $project 'app/build/outputs/apk/release/app-release.apk') (Join-Path $dist 'lds-scripture-reader-v3.3.2.apk') -Force
Write-Output $dist


} finally {
 Remove-Item Env:LDS_UPLOAD_PW -ErrorAction SilentlyContinue
}
