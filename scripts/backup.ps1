param(
    [string]$OutputDirectory = ""
)

$ErrorActionPreference = "Stop"
$RepositoryRoot = Split-Path -Parent $PSScriptRoot
$BackendDirectory = Join-Path $RepositoryRoot "backend"
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

if ([string]::IsNullOrWhiteSpace($OutputDirectory)) {
    $OutputDirectory = Join-Path $RepositoryRoot "database-backup"
}

New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

function Get-EnvValue([string]$Name) {
    $envFile = Join-Path $BackendDirectory ".env"
    if (-not (Test-Path $envFile)) {
        return $null
    }

    foreach ($line in Get-Content $envFile) {
        if ($line -match "^\s*$Name\s*=(.*)\s*$") {
            return $Matches[1].Trim().Trim('"').Trim("'")
        }
    }

    return $null
}

$databaseConnection = Get-EnvValue "DB_CONNECTION"
$backupPrefix = Join-Path $OutputDirectory "diskominfo-backup-$Timestamp"

switch ($databaseConnection) {
    "pgsql" {
        $database = Get-EnvValue "DB_DATABASE"
        $hostName = Get-EnvValue "DB_HOST"
        $port = Get-EnvValue "DB_PORT"
        $username = Get-EnvValue "DB_USERNAME"
        $password = Get-EnvValue "DB_PASSWORD"

        $env:PGPASSWORD = $password
        $dumpFile = "$backupPrefix.sql"
        & pg_dump --host=$hostName --port=$port --username=$username --dbname=$database --no-owner --format=plain --file=$dumpFile
        if ($LASTEXITCODE -ne 0) {
            throw "PostgreSQL backup gagal."
        }
    }
    "sqlite" {
        $database = Get-EnvValue "DB_DATABASE"
        if ([string]::IsNullOrWhiteSpace($database)) {
            throw "DB_DATABASE tidak ditemukan pada backend/.env."
        }

        if ($database -eq ":memory:") {
            throw "Database SQLite :memory: tidak dapat dibackup."
        }

        $databasePath = if ([System.IO.Path]::IsPathRooted($database)) {
            $database
        } else {
            Join-Path $BackendDirectory $database
        }

        if (-not (Test-Path $databasePath)) {
            throw "File database SQLite tidak ditemukan: $databasePath"
        }

        Copy-Item $databasePath "$backupPrefix.sqlite"
    }
    default {
        throw "Backup database otomatis belum mendukung DB_CONNECTION='$databaseConnection'."
    }
}

$storageArchive = "$backupPrefix-storage.zip"
Compress-Archive `
    -Path (Join-Path $BackendDirectory "storage\app\public"), (Join-Path $BackendDirectory "storage\app\private") `
    -DestinationPath $storageArchive

Write-Output "Database backup: $backupPrefix"
Write-Output "Storage backup: $storageArchive"
