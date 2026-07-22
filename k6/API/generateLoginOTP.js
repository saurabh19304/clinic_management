import http from "k6/http"
import { check } from "k6"

function generateLoginOTP() {
    try {
        const url = "https://staging-api.welldonehealth.in/apiV1/generate-otp/"
        const payload = JSON.stringify({
            contact: 7425949833
        })

        const params = {
            headers: {
                "Content-Type": "application/json",
            }
        }

        let response = http.post(url, payload, params);
        // let responseData = JSON.parse(response.body);
        check(response, {
            "status is 200": (response) => response.status === 200,
            "response body has success": (responseData) => responseData.message === "OTP sent successfully",
            "no error in response": (response) => !response.error,
            "Is otp available in response": (response) => response.body.includes('otp')
        })

        console.log("OTP generation response: ", response.body)
        console.log("status code", response.status)
        console.log("error in code", response.error_code)
        console.log("OTP generated successfully");
    }
    catch (error) {
        console.log("Error in generating login OTP: ", error)
    }


}

export default function () {
    generateLoginOTP();
}