import http from "k6/http";
import { check, sleep } from "k6";



function loginAndSingup() {
    const url = ("https://staging-api.welldonehealth.in/token/");
    const payload = JSON.stringify({
        contact: 8806010415,
        password: "Rakesh@0011",
    })

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    let response = http.post(url, payload, params);
    console.log("Response Body: ", response.status);
    console.log("check error code: ", response.error_code);
    console.log("check response error: ", response.error);

    // Check response
    check(response, {
        'status code validation': (response) => response.status === 201,
        'response time < 500ms': (response) => response.timings.duration < 500,
        'error in response': (response) => response.error,
        'Response id valiation': (response) => response.body.includes('id'),
    });

}

export default function () {
    loginAndSingup();
}