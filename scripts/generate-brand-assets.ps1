# Generates the brand marks and social preview image (Windows / System.Drawing).
# Run from the project root:  powershell -ExecutionPolicy Bypass -File scripts/generate-brand-assets.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $root 'public'
$imagesDir = Join-Path $publicDir 'images'
New-Item -ItemType Directory -Force -Path $imagesDir | Out-Null

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-MonogramBitmap([int]$size, [string]$initials) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)

  $navy = [System.Drawing.Color]::FromArgb(20, 43, 74)
  $gold = [System.Drawing.Color]::FromArgb(197, 161, 90)
  $goldLight = [System.Drawing.Color]::FromArgb(233, 217, 181)

  $pad = [float]($size * 0.03)
  $bgPath = New-RoundedRectPath $pad $pad ($size - 2 * $pad) ($size - 2 * $pad) ($size * 0.23)
  $g.FillPath((New-Object System.Drawing.SolidBrush($navy)), $bgPath)

  $inset = [float]($size * 0.115)
  $ringPath = New-RoundedRectPath $inset $inset ($size - 2 * $inset) ($size - 2 * $inset) ($size * 0.15)
  $penWidth = [Math]::Max(1.0, $size * 0.028)
  $g.DrawPath((New-Object System.Drawing.Pen($gold, $penWidth)), $ringPath)

  $font = New-Object System.Drawing.Font('Georgia', [float]($size * 0.35), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rect = New-Object System.Drawing.RectangleF(0, [float]($size * 0.005), $size, $size)
  $g.DrawString($initials, $font, (New-Object System.Drawing.SolidBrush($goldLight)), $rect, $fmt)

  $g.Dispose()
  return $bmp
}

# Favicons
$favicon64 = New-MonogramBitmap 64 'FN'
$favicon64.Save((Join-Path $publicDir 'favicon-64.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$favicon64.Dispose()

$apple = New-MonogramBitmap 180 'FN'
$apple.Save((Join-Path $publicDir 'apple-touch-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$apple.Dispose()

# Open Graph image (1200 x 630)
$og = New-Object System.Drawing.Bitmap(1200, 630)
$g = [System.Drawing.Graphics]::FromImage($og)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$navy = [System.Drawing.Color]::FromArgb(20, 43, 74)
$navySoft = [System.Drawing.Color]::FromArgb(30, 60, 98)
$gold = [System.Drawing.Color]::FromArgb(197, 161, 90)
$goldLight = [System.Drawing.Color]::FromArgb(233, 217, 181)
$white = [System.Drawing.Color]::White
$softWhite = [System.Drawing.Color]::FromArgb(213, 222, 234)

$g.Clear($navy)
$g.FillRectangle((New-Object System.Drawing.SolidBrush($navySoft)), 0, 0, 18, 630)
$g.FillRectangle((New-Object System.Drawing.SolidBrush($gold)), 0, 0, 6, 630)

# Decorative rings on the right
$ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 197, 161, 90), 2)
$g.DrawEllipse($ringPen, 850, 70, 430, 430)
$g.DrawEllipse((New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(45, 197, 161, 90), 1.5)), 800, 20, 530, 530)

# Monogram tile
$tile = New-RoundedRectPath 96 78 76 76 18
$g.FillPath((New-Object System.Drawing.SolidBrush(([System.Drawing.Color]::FromArgb(35, 67, 108)))), $tile)
$g.DrawPath((New-Object System.Drawing.Pen($gold, 2)), $tile)
$monoFont = New-Object System.Drawing.Font('Georgia', 31, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fmt = New-Object System.Drawing.StringFormat
$fmt.Alignment = [System.Drawing.StringAlignment]::Center
$fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
$g.DrawString('FN', $monoFont, (New-Object System.Drawing.SolidBrush($goldLight)), (New-Object System.Drawing.RectangleF(96, 80, 76, 76)), $fmt)

$labelFont = New-Object System.Drawing.Font('Arial', 17, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('A C A D E M I C   P O R T F O L I O', $labelFont, (New-Object System.Drawing.SolidBrush($gold)), 190, 106)

# Name and designation
$nameFont = New-Object System.Drawing.Font('Georgia', 94, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('Full Name', $nameFont, (New-Object System.Drawing.SolidBrush($white)), 86, 230)

$g.FillRectangle((New-Object System.Drawing.SolidBrush($gold)), 96, 368, 86, 4)

$titleFont = New-Object System.Drawing.Font('Arial', 28, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('Lecturer  |  Researcher  |  Academic Professional', $titleFont, (New-Object System.Drawing.SolidBrush($softWhite)), 92, 398)

$detailFont = New-Object System.Drawing.Font('Arial', 21, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('[Department of Your Discipline]   |   [University Name]', $detailFont, (New-Object System.Drawing.SolidBrush($goldLight)), 92, 512)

# Large watermark monogram inside the ring
$bigMono = New-Object System.Drawing.Font('Georgia', 170, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString('FN', $bigMono, (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(70, 197, 161, 90))), (New-Object System.Drawing.RectangleF(850, 70, 430, 430)), $fmt)

$g.Dispose()
$og.Save((Join-Path $imagesDir 'og-image.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$og.Dispose()

Write-Host 'Brand assets generated.'
