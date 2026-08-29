Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile('C:\Ajay\New_Work\Atlas\src\assets\mansion\podium-column.png')
$rect = New-Object System.Drawing.Rectangle 140, 195, 460, 855
$crop = New-Object System.Drawing.Bitmap $rect.Width, $rect.Height
$g = [System.Drawing.Graphics]::FromImage($crop)
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0,0,$rect.Width,$rect.Height), $rect, [System.Drawing.GraphicsUnit]::Pixel)
$crop.Save('C:\Ajay\New_Work\Atlas\column-full-crop.png', [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output "done"
