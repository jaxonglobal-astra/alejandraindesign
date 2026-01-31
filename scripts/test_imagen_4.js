import https from 'https';

const API_KEY = 'AIzaSyARQjBeobsCBWRSw8rjDVeYM0N1I9ZDDmE';
// Targeting the newer, available model found in the list
const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-ultra-generate-001:predict?key=${API_KEY}`;

const data = JSON.stringify({
    instances: [
        { prompt: "A single photorealistic diamond on a black velvet background, dramatic lighting, 8k resolution" }
    ],
    parameters: {
        sampleCount: 1,
        aspectRatio: "1:1"
    }
});

const options = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    }
};

console.log(`Testing URL: ${url}`);

const req = https.request(url, options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log(`Status Code: ${res.statusCode}`);
        if (res.statusCode === 200) {
            console.log("Success! Image data received (truncated).");
            // Check if it has predictions
            try {
                const json = JSON.parse(body);
                if (json.predictions && json.predictions[0] && json.predictions[0].bytesBase64Encoded) {
                    console.log("Validated: Response contains base64 image data.");
                } else {
                    console.log("Warning: Response format unexpected:", body.substring(0, 200));
                }
            } catch (e) {
                console.log("Error parsing JSON:", e.message);
            }
        } else {
            console.log(`Error Response Body: ${body}`);
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
