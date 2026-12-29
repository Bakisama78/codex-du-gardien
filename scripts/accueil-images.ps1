# Recadre les images rondes de l'accueil (carrés de 480 px, légers) vers src/assets/accueil/.
# Sources : captures officielles de Bungie, déjà téléchargées par « npm run fetch-images » et « npm run lieux ».
# Lancer : powershell -ExecutionPolicy Bypass -File scripts/accueil-images.ps1
Add-Type -AssemblyName System.Drawing
$racine = Split-Path $PSScriptRoot -Parent
$images = Join-Path $racine 'public\images'
$sortie = Join-Path $racine 'src\assets\accueil'
New-Item -ItemType Directory -Force $sortie | Out-Null

# nom ; fichier ; coin gauche ; coin haut ; côté du carré
$recadrages = @(
  @('guide',        'lieux\spectre.jpg',                 942, 24,  900),
  @('titan',        'bushido\titan\casque.jpg',          973, 35,  760),
  @('chasseur',     'bushido\chasseur\casque.jpg',       1022, 40, 760),
  @('arcaniste',    'bushido\arcaniste\casque.jpg',      1012, 0,  780),
  @('raids',        'butin\raid-la-chute-du-roi.jpg',    280, 0,   720),
  @('trouver',      'lieux\europe.jpg',                  330, 0,   720),
  @('encyclopedie', 'exotiques\armes\gjallarhorn.jpg',   590, 20,  1050)
)
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$qualite = New-Object System.Drawing.Imaging.EncoderParameters 1
$qualite.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L

foreach ($r in $recadrages) {
  $source = [System.Drawing.Image]::FromFile((Join-Path $images $r[1]))
  $carre = New-Object System.Drawing.Bitmap 480, 480
  $dessin = [System.Drawing.Graphics]::FromImage($carre)
  $dessin.InterpolationMode = 'HighQualityBicubic'
  $dessin.PixelOffsetMode = 'HighQuality'
  $dessin.DrawImage($source, (New-Object System.Drawing.Rectangle 0, 0, 480, 480), $r[2], $r[3], $r[4], $r[4], [System.Drawing.GraphicsUnit]::Pixel)
  $fichier = Join-Path $sortie "$($r[0]).jpg"
  $carre.Save($fichier, $jpeg, $qualite)
  $dessin.Dispose(); $carre.Dispose(); $source.Dispose()
  "$($r[0]).jpg : $([math]::Round((Get-Item $fichier).Length / 1KB)) Ko"
}
