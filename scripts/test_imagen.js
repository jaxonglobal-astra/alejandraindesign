import https from 'https';

const API_KEY = 'AIzaSyARQjBeobsCBWRSw8rjDVeYM0N1I9ZDDmE';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

const options = {
    method: 'GET',
    headers: {
        'Content-Type': 'application/json',
    }
};

const req = https.request(url, options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log(`Status Code: ${res.statusCode}`);
        try {
            const data = JSON.parse(body);
            if (data.models) {
                console.log("Available Models:");
                data.models.forEach(m => {
                    console.log(`- ${m.name} (${m.version}) [Supports: ${m.supportedGenerationMethods}]`);
                });
            } else {
                console.log("Response Body:", body);
            }
        } catch (e) {
            console.log("Response Body:", body);
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.end();
