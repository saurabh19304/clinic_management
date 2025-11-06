import http from 'k6/http'
import { check } from 'k6'


function generateSignupOTP() {
    try {
        const url = "https://apidemo.welldonehealth.in/apiV1/generate-signup-otp/"

        const payload = JSON.stringify({
            contact: 7425949833,
            method: "signup"
        })

        const params = {
            headers: {
                'Content-Type': 'application/json',
            }
        }

        let response = http.post(url, payload, params);
        console.log("Status code validation", response.status)
        console.log("otp successfully sent: ", response.body)
        console.log("check error code: ", response.error_code);
        
        let responseData = JSON.parse(response.body);
        if (responseData.otp) {
            console.log("OTP from response: ", responseData.otp);
        } else {
            console.log("OTP not found in the response");
        }

        check(response, {
            "status code is 200": (response) => response.status === 200,
            "is response time < 500ms": (response) => response.timings.duration < 500,
            "is error in response": (response) => response.error_code,
            "is otp available in response": (response) => response.body.includes('otp'),
        })
        console.log("OTP generated successfully")
    } catch (error) {
        console.log("Error generating OTP: ", error)
    }
}

export default function () {
        generateSignupOTP();
}