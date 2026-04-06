<?php
// api/firebase_helper.php

class FirebaseHelper
{
    private $databaseUrl;

    public function __construct()
    {
        // Replace with your actual Firebase Project ID if different
        $projectId = "test-e6200";
        $this->databaseUrl = "https://{$projectId}-default-rtdb.firebaseio.com/";
    }

    public function get($node)
    {
        $url = $this->databaseUrl . $node . ".json";

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if (curl_errno($ch)) {
            error_log('Firebase GET Error: ' . curl_error($ch));
            return null;
        }

        curl_close($ch);

        if ($httpCode === 200) {
            return json_decode($response, true);
        }

        return null;
    }
}
?>