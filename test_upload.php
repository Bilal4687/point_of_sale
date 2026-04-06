<?php
$bucket = 'test-e6200.firebasestorage.app';
$filename = 'invoices/test_upload_' . time() . '.txt';
$url = "https://firebasestorage.googleapis.com/v0/b/{$bucket}/o?name=" . urlencode($filename);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, "hello world 123");
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: text/plain'
]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

echo "HTTP Code: $httpCode\n";
echo "Response: $response\n";
curl_close($ch);
?>