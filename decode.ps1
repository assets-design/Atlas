$json = Get-Content -Raw 'C:\Users\Hasvanth\.cursor\browser-logs\cdp-response-Page.captureScreenshot-2026-07-30T09-12-37-851Z.json' | ConvertFrom-Json
$bytes = [System.Convert]::FromBase64String($json.data)
[System.IO.File]::WriteAllBytes('C:\Ajay\New_Work\Atlas\tagline-section.png', $bytes)
