param(
  [string]$OutputPath = "docs/tech-deps-report.md",
  [int]$Top = 40
)

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")

function Get-RelativePath([string]$basePath, [string]$fullPath) {
  $baseFull = [System.IO.Path]::GetFullPath($basePath)
  if (-not $baseFull.EndsWith([System.IO.Path]::DirectorySeparatorChar)) {
    $baseFull += [System.IO.Path]::DirectorySeparatorChar
  }

  $targetFull = [System.IO.Path]::GetFullPath($fullPath)
  $baseUri = New-Object System.Uri($baseFull)
  $targetUri = New-Object System.Uri($targetFull)
  $relative = [System.Uri]::UnescapeDataString($baseUri.MakeRelativeUri($targetUri).ToString())
  return ($relative -replace "/", "\\")
}

function Get-DisplayProjectName($packageJson, [string]$relPath) {
  $dir = Split-Path $relPath -Parent
  if ([string]::IsNullOrWhiteSpace($dir)) { $dir = "." }
  if ($null -ne $packageJson.name -and -not [string]::IsNullOrWhiteSpace([string]$packageJson.name)) {
    if ($relPath -eq "package.json") { return "$($packageJson.name) (root)" }
    return "$($packageJson.name) ($dir)"
  }
  return $dir
}

function Add-DependencySet(
  [hashtable]$index,
  $deps,
  [string]$depType,
  [string]$projectName
) {
  if ($null -eq $deps) { return }

  foreach ($prop in $deps.PSObject.Properties) {
    $depName = [string]$prop.Name
    $versionSpec = [string]$prop.Value
    if ([string]::IsNullOrWhiteSpace($depName)) { continue }

    if (-not $index.ContainsKey($depName)) {
      $index[$depName] = @{
        usedBy = New-Object System.Collections.Generic.HashSet[string]
        types  = New-Object System.Collections.Generic.HashSet[string]
        versions = New-Object System.Collections.Generic.HashSet[string]
      }
    }

    $null = $index[$depName].usedBy.Add($projectName)
    $null = $index[$depName].types.Add($depType)
    if (-not [string]::IsNullOrWhiteSpace($versionSpec)) {
      $null = $index[$depName].versions.Add($versionSpec)
    }
  }
}

function Format-ListShort([string[]]$items, [int]$maxItems = 6) {
  if ($null -eq $items -or $items.Count -eq 0) { return "" }
  $sorted = $items | Sort-Object
  if ($sorted.Count -le $maxItems) { return ($sorted -join ", ") }
  $head = $sorted | Select-Object -First $maxItems
  return (($head -join ", ") + ", …(+" + ($sorted.Count - $maxItems) + ")")
}

$packageFiles =
  Get-ChildItem -Path $repoRoot -Recurse -Force -File -Filter package.json |
  Where-Object {
    $_.FullName -notmatch "\\node_modules\\" -and
    $_.FullName -notmatch "\\dist\\" -and
    $_.FullName -notmatch "\\.nx\\" -and
    $_.FullName -notmatch "\\tmp\\" -and
    $_.FullName -notmatch "\\uploads\\" -and
    $_.FullName -notmatch "\\MediaUploads\\"
  } |
  Sort-Object FullName

if ($packageFiles.Count -eq 0) {
  throw "No package.json files found under $repoRoot (after exclusions)."
}

$runtimeIndex = @{}
$devIndex = @{}
$peerIndex = @{}
$workspacePackages = @()

foreach ($file in $packageFiles) {
  $rel = Get-RelativePath $repoRoot $file.FullName
  $raw = Get-Content -LiteralPath $file.FullName -Raw
  $pkg = $raw | ConvertFrom-Json
  $projectName = Get-DisplayProjectName $pkg $rel
  $workspacePackages += [PSCustomObject]@{
    Project = $projectName
    Path = $rel
  }

  Add-DependencySet -index $runtimeIndex -deps $pkg.dependencies -depType "dependencies" -projectName $projectName
  Add-DependencySet -index $devIndex -deps $pkg.devDependencies -depType "devDependencies" -projectName $projectName
  Add-DependencySet -index $peerIndex -deps $pkg.peerDependencies -depType "peerDependencies" -projectName $projectName
}

function Index-ToRows([hashtable]$index) {
  $rows = @()
  foreach ($name in $index.Keys) {
    $entry = $index[$name]
    $usedBy = @($entry.usedBy)
    $types = @($entry.types)
    $versions = @($entry.versions)
    $rows += [PSCustomObject]@{
      Package = $name
      Projects = $usedBy.Count
      Types = ($types | Sort-Object) -join ", "
      Versions = ($versions | Sort-Object) -join ", "
      UsedBy = ($usedBy | Sort-Object)
    }
  }
  return $rows
}

$runtimeRows = Index-ToRows $runtimeIndex | Sort-Object -Property @{ Expression = "Projects"; Descending = $true }, "Package"
$devRows = Index-ToRows $devIndex | Sort-Object -Property @{ Expression = "Projects"; Descending = $true }, "Package"
$peerRows = Index-ToRows $peerIndex | Sort-Object -Property @{ Expression = "Projects"; Descending = $true }, "Package"

$now = Get-Date
$outFull = Join-Path $repoRoot $OutputPath
$outDir = Split-Path $outFull -Parent
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

$sb = New-Object System.Text.StringBuilder

$null = $sb.AppendLine("# Technology & dependency report")
$null = $sb.AppendLine("")
$null = $sb.AppendLine("- Generated: $($now.ToString('yyyy-MM-dd HH:mm:ss'))")
$null = $sb.AppendLine("- Repo root: $repoRoot")
$null = $sb.AppendLine("- package.json scanned: $($workspacePackages.Count)")
$null = $sb.AppendLine("")

$null = $sb.AppendLine("## Workspace packages scanned")
foreach ($p in ($workspacePackages | Sort-Object Path)) {
  $null = $sb.AppendLine(('- {0} — `{1}`' -f $p.Project, $p.Path))
}
$null = $sb.AppendLine("")

function Append-TopTable([System.Text.StringBuilder]$sb, [string]$title, $rows, [int]$top) {
  $null = $sb.AppendLine("## $title (top $top)")
  $null = $sb.AppendLine("")
  $null = $sb.AppendLine("| package | projects | types | versions | used by |")
  $null = $sb.AppendLine("|---|---:|---|---|---|")
  foreach ($r in ($rows | Select-Object -First $top)) {
    $usedByShort = Format-ListShort $r.UsedBy 6
    $versionsShort = $r.Versions
    if ($versionsShort.Length -gt 80) { $versionsShort = $versionsShort.Substring(0, 77) + "..." }
    $null = $sb.AppendLine(('| `{0}` | {1} | {2} | {3} | {4} |' -f $r.Package, $r.Projects, $r.Types, $versionsShort, $usedByShort))
  }
  $null = $sb.AppendLine("")
}

Append-TopTable -sb $sb -title "Runtime dependencies" -rows $runtimeRows -top $Top
Append-TopTable -sb $sb -title "Dev dependencies" -rows $devRows -top $Top
Append-TopTable -sb $sb -title "Peer dependencies" -rows $peerRows -top ([Math]::Min($Top, 25))

Set-Content -LiteralPath $outFull -Value $sb.ToString() -Encoding UTF8

Write-Host "Wrote report to: $outFull"
