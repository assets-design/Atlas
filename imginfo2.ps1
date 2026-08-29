Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('C:\Ajay\New_Work\Atlas\src\assets\mansion\podium-column.png')
$bmp = New-Object System.Drawing.Bitmap $img
$w = $bmp.Width
$h = $bmp.Height

function IsBgAt($x, $y) {
    $p = $bmp.GetPixel($x, $y)
    return ($p.A -lt 10) -or ($p.R -gt 245 -and $p.G -gt 245 -and $p.B -gt 245)
}

# For each row from y=180 to y=1120, find all non-bg x runs (to detect column vs disc as separate runs)
for ($y = 180; $y -le 1120; $y += 10) {
    $runs = @()
    $inRun = $false
    $runStart = 0
    for ($x = 0; $x -lt $w; $x++) {
        $bg = IsBgAt $x $y
        if (-not $bg -and -not $inRun) { $inRun = $true; $runStart = $x }
        if ($bg -and $inRun) { $inRun = $false; $runs += "$runStart-$($x-1)" }
    }
    if ($inRun) { $runs += "$runStart-$($w-1)" }
    Write-Output ("y=$y : " + ($runs -join ", "))
}
