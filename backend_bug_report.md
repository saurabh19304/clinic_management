# Backend Bug Report: Appointment Booking Failure

## The Issue
When a patient attempts to book an appointment from the frontend, the system fails to book the appointment and no appointment record is created. The backend completely crashes and returns a `500 Internal Server Error`. 

The exact error returned to the frontend is:
```json
{
  "detail": "name 'charge_calculator' is not defined"
}
```

## The Cause
This is a Python `NameError` occurring on the backend. In the Django view or serializer handling the booking, the code attempts to reference a variable or function named `charge_calculator` when processing the `amount` field. However, `charge_calculator` has not been imported or defined in that specific Python file.

Because the backend code crashes, the appointment is never saved to the database, which breaks the connection between the patient app and the doctor's dashboard.

## Required Backend Fix
1. Locate the endpoint handling `POST /apiV1/book-appointment/`.
2. Check the code path that calculates or verifies the appointment fee (specifically where it processes the `amount` parameter).
3. Import the missing `charge_calculator` function at the top of the file (e.g., `from <module> import charge_calculator`).
4. Ensure the `charge_calculator` handles the expected data types properly to prevent further exceptions.

---

## API Payload Reference

For context, here is the exact JSON payload the frontend is currently sending to the backend for a successful booking. The backend must be able to accept these fields (specifically the `amount` field) without crashing:

```json
{
  "doctor": 195,                     // Integer: Doctor ID
  "branch": 212,                     // Integer: Branch ID
  "patient": 14409,                  // Integer: Patient ID
  "is_first_visit": true,            // Boolean
  "is_equeue": true,                 // Boolean
  "amount": 100,                     // Integer: Expected fee
  "reason": "general_consultation",  // String (snake_case)
  "payment_method": "cash",          // String
  "date": "2026-06-11",              // Date string (YYYY-MM-DD)
  "appointment_date": "2026-06-11"   // Date string (YYYY-MM-DD)
}
```
