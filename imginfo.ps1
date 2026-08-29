Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Ajay\New_Work\Atlas\src\assets\mansion\podium-column.png')
Write-Output ("{0} x {1}" -f $img.Width, $img.Height)

$bmp = New-Object System.Drawing.Bitmap $img
$w = $bmp.Width
$h = $bmp.Height

function IsBgAt($x, $y) {
    $p = $bmp.GetPixel($x, $y)
    return ($p.A -lt 10) -or ($p.R -gt 245 -and $p.G -gt 245 -and $p.B -gt 245)
}

foreach ($xTest in 190,220,250,280,300,330,360,400,450,500,540) {
    $top = -1
    $bottom = -1
    for ($y = 0; $y -lt $h; $y++) {
        if (-not (IsBgAt $xTest $y)) {
            if ($top -eq -1) { $top = $y }
            $bottom = $y
        }
    }
    Write-Output ("x=$xTest : top=$top bottom=$bottom (top%={0:N2} bottom%={1:N2})" -f (100*$top/$h), (100*$bottom/$h))
}

# Find overall left column horizontal bounds by scanning a row near capital (y ~ 20%) and near base (y ~ 85%)
$yCapital = [int]($h * 0.22)
$left=-1; $right=-1
for ($x=0; $x -lt $w; $x++) {
    if (-not (IsBgAt $x $yCapital)) {
        if ($left -eq -1) { $left = $x }
        $right = $x
    }
}
Write-Output ("capital row y=$yCapital : left=$left right=$right (left%={0:N2} right%={1:N2})" -f (100*$left/$w),(100*$right/$w))
