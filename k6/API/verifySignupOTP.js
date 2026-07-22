import http from "k6/http"
import { check } from "k6"

function verifySignupOTP() {
    try {
        const url = "https://staging-api.welldonehealth.in/apiV1/verify-signup-otp/"

        const payload = JSON.stringify({
            name: "Abc",
            contact: "6526974496",
            otp: "888888",
            email: "abc123@gmail.com"
        })


        const params = {
            headers: {
                'Content-Type': 'application/json'
            }
        }

        let response = http.post(url, payload, params)
        check(response, {
            "Status code is 200": (response) => response.status === 200,
            "Response time is lessthan 500ms": (response) => response.timings.duration < 500,
            "is otp verified": (response) => response.body.includes("otp"),
            "Any error in response": (response) => response.error_code === null,
        })
        console.log("OTP verified successfully", response.body)
        console.log("Status code validation", response.status)
        console.log("check error code: ", response.error_code);
    }
    catch (error) {
        console.error("Error in verifySignupOTP:", error);
    }
}

// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzYwNjc5MTIxLCJpYXQiOjE3NjA1OTI3MjEsImp0aSI6ImMyNjA4NDExMTFjOTQwMWI5OTBjMTdjYzY4MGUyZmI5IiwidXNlcl9pZCI6ImJiZmM3M2QxLTBmNTktNDc3Ny05YTA0LTI1MTNlNWUxMzBhYyJ9.JzjLVXmYdqLioNait5ECRQzo965qEjgrApnwlgbEbmY

export default function () {
    verifySignupOTP();
}