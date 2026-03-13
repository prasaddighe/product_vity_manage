$body = @{
    fullName = "Prasad"
    username = "admin"
    email    = "admin"
    password = "Admin@Simplify"
} | ConvertTo-Json

Write-Host "=== Testing REGISTER API ===" -ForegroundColor Cyan
Write-Host "URL: http://localhost:8080/api/auth/register"
Write-Host "Payload: $body"
Write-Host ""

try {
    $response = Invoke-RestMethod `
        -Uri "http://localhost:8080/api/auth/register" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body `
        -ErrorAction Stop

    Write-Host "SUCCESS!" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5
}
catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "HTTP Status: $statusCode" -ForegroundColor Red

    try {
        $stream  = $_.Exception.Response.GetResponseStream()
        $reader  = New-Object System.IO.StreamReader($stream)
        $errBody = $reader.ReadToEnd()
        Write-Host "Error Response:" -ForegroundColor Yellow
        Write-Host $errBody
    }
    catch {
        Write-Host "Could not read error body: $_" -ForegroundColor Red
    }

    Write-Host ""
    Write-Host "Full Exception: $($_.Exception.Message)" -ForegroundColor Red
}
