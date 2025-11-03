Param(
  [string]$SourceDir = "imagens pesco",
  [int]$Quality = 80
)

Write-Host "Convertendo imagens para .webp a partir de '$SourceDir' com qualidade $Quality..."

if (!(Test-Path $SourceDir)) {
  Write-Error "Diretório '$SourceDir' não encontrado."; exit 1
}

# Procura ferramentas disponíveis: cwebp (Google WebP) ou magick (ImageMagick)
$hasCwebp = (Get-Command cwebp -ErrorAction SilentlyContinue) -ne $null
$hasMagick = (Get-Command magick -ErrorAction SilentlyContinue) -ne $null

if (-not $hasCwebp -and -not $hasMagick) {
  Write-Host "Não encontrei 'cwebp' nem 'magick'. Instale uma das opções:" -ForegroundColor Yellow
  Write-Host "- cwebp (Google WebP): https://developers.google.com/speed/webp/download" -ForegroundColor Yellow
  Write-Host "- ImageMagick: https://imagemagick.org/script/download.php#windows" -ForegroundColor Yellow
  exit 1
}

$files = Get-ChildItem -Path $SourceDir -File -Include *.png, *.jpg, *.jpeg
if ($files.Count -eq 0) { Write-Host "Nenhuma imagem PNG/JPG encontrada."; exit 0 }

foreach ($f in $files) {
  $out = [System.IO.Path]::ChangeExtension($f.FullName, 'webp')
  if ($hasCwebp) {
    & cwebp -q $Quality --mt "$($f.FullName)" -o "$out"
  } elseif ($hasMagick) {
    & magick "$($f.FullName)" -quality $Quality "$out"
  }
  if (Test-Path $out) {
    Write-Host "OK: $($f.Name) -> $(Split-Path $out -Leaf)"
  } else {
    Write-Host "FALHOU: $($f.Name)" -ForegroundColor Red
  }
}

Write-Host "Concluído. Atualize o Git LFS e faça o push."

