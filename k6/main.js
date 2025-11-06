// api testing functions imports

import login from "./API/login.js";
import formSubmission from "./API/formSubmission.js";
import checkUser from "./API/checkUser.js";
import generateSignupOTP from "./API/generateSignupOTP.js";
import verifySignupOTP from "./API/verifySignupOTP.js";
import generateLoginOTP from "./API/generateLoginOTP.js"




// k6 modules imports
import { sleep } from "k6";
import { Rate, Counter, Trend } from "k6/metrics";

// Custom metrics
const errorRate = new Rate('custom_error_rate');
const errorCounter = new Counter('custom_errors');
const successRate = new Rate('custom_success_rate');
const responseTimeByStatus = new Trend('response_time_by_status');

export let options = {
    stages: [
        { duration: "5s", target: 5 }, // Ramp up to 10 users over 5 seconds
        { duration: "10s", target: 10 },  // Stay at 20 users for 10 seconds
        { duration: "15s", target: 20 },
        { duration: "20s", target: 100 },
        // { duration: "25s", target: 500 },
        // { duration: "30s", target: 1000 },
        // { duration: "35s", target: 700 },
        { duration: "40s", target: 350 },
        { duration: "45s", target: 100 },
        { duration: "50s", target: 10 },
        { duration: "60s", target: 0 },
            // Ramp down to 0 users over 30 seconds
    ],
    // vus: 100,
    // iterations: 1000,
    thresholds: {   
        http_req_duration: ['p(95)<1000'],
        custom_error_rate: ['rate<0.1'], // Error rate should be less than 10%
    }
};
export default function () {
    login();
    formSubmission();
    checkUser();
    generateSignupOTP();
    verifySignupOTP();
    generateLoginOTP();
    sleep(1);
}