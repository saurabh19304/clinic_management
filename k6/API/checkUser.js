import http from 'k6/http'
import { check } from 'k6'


function checkUser() {
    const url = "https://staging-api.welldonehealth.in/apiV1/check-user-by-contact/?contact=8806010415"

    const payload = JSON.stringify({
        contact: 8806010415,
        Password: "Rakesh@0011",
    })

    const params = {
        Header: {
            'Content-Type': 'application/json',
        }
    }

    let response = http.get(url, payload, params);
    console.log("Status code validation", response.status)
    console.log("Response Body is already available: ", response.body)
    console.log("check error code: ", response.error_code);

    check(response, {
        'status code validation': (response) => response.status === 200,
        'response time < 500ms': (response) => response.timings.duration < 500,
        'error in response': (response) => response.error,
        'Response id valiation': (response) => response.body.includes('id'),
    })


}

export default function () {
    checkUser();
}