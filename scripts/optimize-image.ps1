# Convert a generated PNG into a sized, quality-82 JPEG for the web.
#
# Generated images arrive as 2K PNGs (6-11MB each). Shipping those raw would
# put ~200MB of source imagery in the repo and slow every build. next/image
# still does its own optimization at request time; this just keeps the source
# assets sane.
#
# Usage:
#   .\scripts\optimize-image.ps1 -In raw.png -Out public\images\dishes\ribeye.jpg -MaxWidth 1200

param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$MaxWidth = 1200,
  [int]$Quality = 82
)

Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $In)) { throw "input not found: $In" }

$img = [System.Drawing.Image]::FromFile((Resolve-Path $In))
try {
  # Never upscale — a 2K source downscaled is sharp, an upscaled one is mush.
  $ratio = [Math]::Min(1.0, $MaxWidth / $img.Width)
  $w = [int]($img.Width * $ratio)
  $h = [int]($img.Height * $ratio)

  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($img, 0, 0, $w, $h)
  $g.Dispose()

  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
           Where-Object { $_.MimeType -eq 'image/jpeg' }
  $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)

  $dir = Split-Path -Parent $Out
  if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }

  $bmp.Save($Out, $codec, $params)
  $bmp.Dispose()

  $before = [math]::Round((Get-Item $In).Length / 1MB, 2)
  $after = [math]::Round((Get-Item $Out).Length / 1MB, 2)
  Write-Output "$Out  ${w}x${h}  ${before}MB -> ${after}MB"
}
finally {
  $img.Dispose()
}
