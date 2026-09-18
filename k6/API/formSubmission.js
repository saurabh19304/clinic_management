import http from 'k6/http'
import { check } from 'k6'

function formSubmission() {
    const url = "https://staging-api.welldonehealth.in/apiV1/user/"
    const payload = JSON.stringify({
        name: "Abc",
        contact: 6526974668,
        email: "abc123@gmail.com",
        password: "ab@123",
        roles: 8,

    })

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    let response = http.post(url, payload, params)
    console.log("Response Body: ", response.body);
    console.log("Response Status: ", response.status);
    console.log("check error code: ", response.error_code);
    console.log("check response error: ", response.error);
    console.log("check response time: ", response.timings.duration);

    check(response, {
        'status code validation': (response) => response.status === 200,
        'response time < 500ms': (response) => response.timings.duration < 500,
        'error in response': (response) => response.error,
        'Response id valiation': (response) => response.body.includes('id'),
    })

}


export default function () {
    formSubmission();
}