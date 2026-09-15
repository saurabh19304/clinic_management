# Backend Rx Settings Integration Requirements

This document explains the root cause of the Rx Settings validation errors encountered on `/apiV1/master-settings/` and outlines the backend specifications required to ensure full database persistence for prescription configuration.

---

## 1. Issue Summary

When saving prescription settings from the dashboard, the backend returned an HTTP 400 validation error:

```json
{
  "prescription_format": ["\"template4\" is not a valid choice."]
}
```

### Root Cause
1. **Model Choice Mismatch**:
   * The frontend submitted `prescription_format = "template4"`.
   * The Django `MasterSetting` model validates `prescription_format` against a predefined tuple of choices (e.g. `classic`, `modern`, `clinical`, `premium`, `minimal`).
   * Because `"template4"` was not in the model choices, Django threw a `ValidationError`.

2. **Cascade Failure**:
   * Because the request failed with HTTP 400, **none** of the doctor's configuration settings (font size, margins, header height, footer height, language, etc.) were saved.
   * Upon page reload (`F5`), the settings reverted to initial defaults.

---

## 2. Frontend Mapping Implemented

To ensure backward compatibility with the current backend without altering the UI, the frontend now implements bidirectional mapping:

| UI Selection | Frontend Key | Backend Choice Sent |
|--------------|--------------|---------------------|
| Template 1 (Default) | `template1` | `"classic"` |
| Template 2 | `template2` | `"modern"` |
| Template 3 | `template3` | `"clinical"` |
| Template 4 | `template4` | `"premium"` |

> When reading from `GET /apiV1/master-settings/`, the frontend translates `"classic"` $\rightarrow$ `template1`, `"modern"` $\rightarrow$ `template2`, `"clinical"` $\rightarrow$ `template3`, and `"premium"` $\rightarrow$ `template4`.

---

## 3. Recommended Backend Schema Updates

To natively support all Rx configuration capabilities (including custom header/footer heights and watermarks), ensure the `MasterSetting` Django model and serializer support the following fields:

### Model Fields (`MasterSetting`)

```python
from django.db import models

class MasterSetting(models.Model):
    PRESCRIPTION_FORMAT_CHOICES = (
        ('classic', 'Classic (Template 1)'),
        ('modern', 'Modern (Template 2)'),
        ('clinical', 'Clinical (Template 3)'),
        ('premium', 'Premium (Template 4)'),
        ('minimal', 'Minimal'),
        # Optional: Add aliases directly if desired
        ('template1', 'Template 1'),
        ('template2', 'Template 2'),
        ('template3', 'Template 3'),
        ('template4', 'Template 4'),
    )

    PRESCRIPTION_TYPE_CHOICES = (
        ('digital', 'Digital'),
        ('analog', 'Analog'),
    )

    doctor = models.ForeignKey('Doctor', on_delete=models.CASCADE, related_name='master_settings')
    font_size = models.IntegerField(default=14)
    custom_layout = models.BooleanField(default=False)
    page_size_type = models.CharField(max_length=10, default='A4') # 'A4', 'A5'
    
    # Margins (in cm)
    top_margin = models.FloatField(default=0.0)
    bottom_margin = models.FloatField(default=0.0)
    left_margin = models.FloatField(default=1.0)
    right_margin = models.FloatField(default=1.0)

    # Template & Formatting
    prescription_format = models.CharField(max_length=30, choices=PRESCRIPTION_FORMAT_CHOICES, default='classic')
    communication_language = models.CharField(max_length=10, default='en')
    prescription_type = models.CharField(max_length=20, choices=PRESCRIPTION_TYPE_CHOICES, default='digital')

    # Header Controls
    use_header_height = models.BooleanField(default=False)
    header_height = models.FloatField(default=0.0) # in cm
    header_image = models.ImageField(upload_to='rx_headers/', null=True, blank=True)

    # Footer Controls
    use_footer_height = models.BooleanField(default=False)
    footer_height = models.FloatField(default=0.0) # in cm
    footer_image = models.ImageField(upload_to='rx_footers/', null=True, blank=True)

    # Watermark / Background Graphics
    show_background = models.BooleanField(default=False)
    use_custom_watermark = models.BooleanField(default=True)
    watermark_intensity = models.IntegerField(default=50) # 0 to 100 (%)
    background_graphics = models.ImageField(upload_to='rx_watermarks/', null=True, blank=True)

    # Doctor Digital Signature
    signature = models.ImageField(upload_to='rx_signatures/', null=True, blank=True)

    # Analog Mode Assets
    analog_image = models.ImageField(upload_to='rx_analog/', null=True, blank=True)
    analog_details = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

---

## 4. API Endpoints

### 1. Retrieve Master Settings
* **Endpoint**: `GET /apiV1/master-settings/?doctor=<doctor_id>`
* **Status**: `200 OK`
* **Response**:
```json
[
  {
    "id": 43,
    "doctor": 195,
    "font_size": 15,
    "custom_layout": false,
    "page_size_type": "A4",
    "top_margin": 1.9,
    "bottom_margin": 1.9,
    "left_margin": 1.9,
    "right_margin": 1.9,
    "prescription_format": "premium",
    "communication_language": "te",
    "show_background": true,
    "prescription_type": "analog",
    "use_header_height": true,
    "header_height": 2.5,
    "header_image": "https://domain.com/media/rx_headers/header.png",
    "use_footer_height": true,
    "footer_height": 1.5,
    "footer_image": "https://domain.com/media/rx_footers/footer.png",
    "use_custom_watermark": true,
    "watermark_intensity": 60,
    "background_graphics": "https://domain.com/media/rx_watermarks/wm.png",
    "signature": "https://domain.com/media/rx_signatures/sig.png"
  }
]
```

### 2. Update Master Settings
* **Endpoint**: `PATCH /apiV1/master-settings/<id>/` (or `PUT`)
* **Content-Type**: `multipart/form-data`
* **Payload Fields**: Same as above.
* **Status**: `200 OK`
