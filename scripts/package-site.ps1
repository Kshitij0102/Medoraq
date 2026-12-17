$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$siteFiles = @(
    "_headers",
    "404.html",
    "about.html",
    "anatomy-data.js",
    "cases.html",
    "college.html",
    "drug-data.js",
    "drug-questions.js",
    "drugs.html",
    "favicon.svg",
    "index.html",
    "leaderboard.html",
    "mcqs.html",
    "notes.html",
    "pyqs.html",
    "robots.txt",
    "script.js",
    "search.html",
    "style.css",
    "study.html",
    "tutor.html"
)

$tempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("medoraq-site-" + [guid]::NewGuid().ToString("N"))
$stagingDirectory = Join-Path $tempRoot "site"
$temporaryArchive = Join-Path $tempRoot "medoraq-deploy.zip"
$outputArchive = Join-Path $repoRoot "medoraq-deploy.zip"

try {
    New-Item -ItemType Directory -Path $stagingDirectory -Force | Out-Null

    foreach ($file in $siteFiles) {
        $sourcePath = Join-Path $repoRoot $file
        if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
            throw "Required website file is missing: $file"
        }

        Copy-Item -LiteralPath $sourcePath -Destination $stagingDirectory
    }

    Compress-Archive -Path (Join-Path $stagingDirectory "*") -DestinationPath $temporaryArchive -CompressionLevel Optimal
    Move-Item -LiteralPath $temporaryArchive -Destination $outputArchive -Force
    Write-Host "Updated medoraq-deploy.zip with $($siteFiles.Count) website files."
}
finally {
    $tempPrefix = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath())
    $resolvedTempRoot = [System.IO.Path]::GetFullPath($tempRoot)
    if (-not $resolvedTempRoot.StartsWith($tempPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Temporary directory resolved outside the system temp folder. It was left untouched."
    }

    if (Test-Path -LiteralPath $resolvedTempRoot) {
        Remove-Item -LiteralPath $resolvedTempRoot -Recurse -Force
    }
}
