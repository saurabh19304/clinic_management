# Prescription (Rx) Master Settings — Backend Specification & Handover Document

## 1. Executive Summary
This document outlines the required backend schema, endpoints, data types, and synchronization logic for doctor-specific **Prescription Master Settings** (`/apiV1/master-settings/`).

The frontend has been updated with dual-field compatibility (supporting both legacy and new naming conventions), resilient conflict resolution (auto-detecting existing doctor settings to prevent duplicate primary key/unique constraint failures), and full support for all prescription templates, margins, and header/footer configurations.

---

## 2. API Endpoints

### 2.1 Fetch Doctor Master Setting
- **Endpoint:** `GET /apiV1/master-settings/`
- **Query Parameter:** `doctor=<doctor_id>` (integer ID)
- **Response:** Array of setting objects or paginated results (`{ count, results: [...] }` or `[...]`)
- **Status Code:** `200 OK`

#### Response Example:
```json
[
  {
    "id": 42,
    "doctor": 105,
    "font_size": 14,
    "custom_layout": true,
    "hide_header_footer": true,
    "page_size_type": "A4",
    "top_margin": 1.5,
    "bottom_margin": 1.5,
    "left_margin": 1.5,
    "right_margin": 1.5,
    "prescription_format": "template1",
    "presciption_formate": "template1",
    "communication_language": "en",
    "show_background": false,
    "prescription_type": "digital",
    "header_height": 120,
    "use_header_height": false,
    "footer_height": 80,
    "use_footer_height": false,
    "watermark_intensity": 50,
    "use_custom_watermark": true,
    "header_image": "/media/prescriptions/headers/header_42.png",
    "footer_image": "/media/prescriptions/footers/footer_42.png",
    "background_graphics": null,
    "signature": "/media/doctors/signatures/sig_105.png",
    "analog_image": null,
    "analog_details": {
      "height": 2000,
      "width": 1414
    },
    "status": true
  }
]
```

---

### 2.2 Create Master Setting
- **Endpoint:** `POST /apiV1/master-settings/`
- **Content-Type:** `multipart/form-data`
- **Behavior:**
  - If a setting record **already exists** for the given `doctor`, the backend should ideally update the existing record (upsert pattern) or return `400 Bad Request` with an informative error message: `{"error": "Doctor settings already exist", "existing_id": 42}` so the client can immediately redirect to `PATCH /apiV1/master-settings/42/`.
- **Status Code:** `201 Created` or `200 OK`

---

### 2.3 Update Master Setting
- **Endpoint:** `PATCH /apiV1/master-settings/<id>/` or `PUT /apiV1/master-settings/<id>/`
- **Content-Type:** `multipart/form-data`
- **Status Code:** `200 OK`

---

## 3. Recommended Django Model Schema

Below is the recommended Django ORM model definition to ensure 100% compatibility with all frontend settings:

```python
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class MasterSetting(models.Model):
    # One master setting per doctor
    doctor = models.OneToOneField(
        'doctor.Doctor',
        on_delete=models.CASCADE,
        related_name='master_setting',
        db_index=True
    )
    
    # Typography & Paper Size
    font_size = models.PositiveSmallIntegerField(
        default=14,
        validators=[MinValueValidator(8), MaxValueValidator(18)],
        help_text="Base font size in pixels (8-18)"
    )
    page_size_type = models.CharField(
        max_length=10,
        default='A4',
        choices=[('A4', 'A4'), ('A5', 'A5')]
    )
    
    # Margins (in centimeters or millimeters as decimal numbers)
    top_margin = models.FloatField(default=0.0)
    bottom_margin = models.FloatField(default=0.0)
    left_margin = models.FloatField(default=1.5)
    right_margin = models.FloatField(default=1.5)
    
    # Template Selection (Normalized names: template1, template2, template3, template4)
    prescription_format = models.CharField(
        max_length=50,
        default='template1',
        help_text="template1 (Classic), template2 (Modern), template3 (Compact), template4 (Detailed)"
    )
    # Legacy alias field for backward compatibility
    presciption_formate = models.CharField(
        max_length=50,
        default='template1',
        null=True,
        blank=True
    )
    
    # Layout Toggles
    custom_layout = models.BooleanField(
        default=True,
        help_text="True if custom layout/header/footer is applied"
    )
    hide_header_footer = models.BooleanField(
        default=True,
        help_text="Legacy alias: mirrors custom_layout"
    )
    show_background = models.BooleanField(default=False)
    prescription_type = models.CharField(
        max_length=20,
        default='digital',
        choices=[('digital', 'Digital'), ('analog', 'Analog')]
    )
    communication_language = models.CharField(max_length=10, default='en')
    
    # Dimensions & Watermarks
    header_height = models.FloatField(default=0.0)
    use_header_height = models.BooleanField(default=False)
    footer_height = models.FloatField(default=0.0)
    use_footer_height = models.BooleanField(default=False)
    watermark_intensity = models.PositiveSmallIntegerField(
        default=50,
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    use_custom_watermark = models.BooleanField(default=True)
    
    # Uploaded Graphic Assets
    header_image = models.ImageField(upload_to='prescriptions/headers/', null=True, blank=True)
    footer_image = models.ImageField(upload_to='prescriptions/footers/', null=True, blank=True)
    background_graphics = models.ImageField(upload_to='prescriptions/graphics/', null=True, blank=True)
    signature = models.ImageField(upload_to='prescriptions/signatures/', null=True, blank=True)
    analog_image = models.ImageField(upload_to='prescriptions/analog/', null=True, blank=True)
    
    # JSON Details
    analog_details = models.JSONField(null=True, blank=True, default=dict)
    
    # Status & Audit
    status = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'master_settings'
        verbose_name = 'Master Setting'
        verbose_name_plural = 'Master Settings'

    def save(self, *args, **kwargs):
        # Auto-sync legacy and new fields
        if self.prescription_format and not self.presciption_formate:
            self.presciption_formate = self.prescription_format
        elif self.presciption_formate and not self.prescription_format:
            self.prescription_format = self.presciption_formate
        self.hide_header_footer = self.custom_layout
        super().save(*args, **kwargs)
```

---

## 4. Required Serializer Changes (`MasterSettingSerializer`)

In Django REST Framework:
```python
from rest_framework import serializers
from .models import MasterSetting

class MasterSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = MasterSetting
        fields = '__all__'
        extra_kwargs = {
            'presciption_formate': {'required': False},
            'hide_header_footer': {'required': False},
        }

    def validate(self, attrs):
        # Ensure either prescription_format or presciption_formate is set
        fmt = attrs.get('prescription_format') or attrs.get('presciption_formate')
        if fmt:
            attrs['prescription_format'] = fmt
            attrs['presciption_formate'] = fmt
        if 'custom_layout' in attrs:
            attrs['hide_header_footer'] = attrs['custom_layout']
        elif 'hide_header_footer' in attrs:
            attrs['custom_layout'] = attrs['hide_header_footer']
        return attrs
```

---

## 5. ViewSet Upsert Handling (Recommended)

In `MasterSettingViewSet`:
```python
from rest_framework import viewsets, status
from rest_framework.response import Response

class MasterSettingViewSet(viewsets.ModelViewSet):
    queryset = MasterSetting.objects.all()
    serializer_class = MasterSettingSerializer
    filterset_fields = ['doctor']

    def create(self, request, *args, **kwargs):
        doctor_id = request.data.get('doctor')
        if doctor_id:
            existing = MasterSetting.objects.filter(doctor_id=doctor_id).first()
            if existing:
                serializer = self.get_serializer(existing, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
        return super().create(request, *args, **kwargs)
```

---

## 6. Frontend Handled Features
1. **Dual Field Dispatch**: Frontend sends both `prescription_format` and `presciption_formate`, `custom_layout` and `hide_header_footer`.
2. **Auto-Lookup Before Create**: If no setting ID is present in state, frontend queries `GET /apiV1/master-settings/?doctor=<id>` before attempting `POST`.
3. **Conflict Recovery**: If a `POST` fails due to existing record, the frontend automatically looks up the doctor's record and uses `PATCH`/`PUT`.
4. **App-Wide Loading**: The app reloads active doctor prescription settings upon doctor switch and on app launch (`src/App/index.js`), persisting to both global state (`dataValue.dataState.settings`) and local storage (`rx_settings_<docId>`).

---

## 7. Doctor Investigation Defaults API (New Requirement)

### 7.1 Overview
When a doctor selects an investigation parameter and enters or modifies its reference range (`ref_range`) and unit (`unit`), the system must persist these preferences specifically for that doctor. When the doctor selects that investigation parameter again, the saved `ref_range` and `unit` are automatically pre-populated.

### 7.2 Endpoints

#### 1. Fetch Doctor Investigation Defaults
- **Endpoint:** `GET /apiV1/doctor-investigation-defaults/`
- **Query Parameters:**
  - `doctor=<doctor_id>` (Required)
  - `parameter=<parameter_name>` (Optional, case-insensitive search or exact match)
- **Status Code:** `200 OK`
- **Response Format:**
```json
[
  {
    "id": 12,
    "doctor": 105,
    "parameter": "Fasting blood sugar (fbs)",
    "unit": "mg/dL",
    "ref_range": "70 - 100",
    "updated_at": "2026-09-15T12:30:00Z"
  },
  {
    "id": 13,
    "doctor": 105,
    "parameter": "Serum Creatinine",
    "unit": "mg/dL",
    "ref_range": "0.7 - 1.3",
    "updated_at": "2026-09-15T12:35:00Z"
  }
]
```

#### 2. Create or Update Doctor Investigation Default (Upsert)
- **Endpoint:** `POST /apiV1/doctor-investigation-defaults/`
- **Payload:**
```json
{
  "doctor": 105,
  "parameter": "Fasting blood sugar (fbs)",
  "unit": "mg/dL",
  "ref_range": "70 - 100"
}
```
- **Backend Behavior:**
  - If a record for `(doctor, parameter)` (case-insensitive) already exists, update `unit` and `ref_range` and return `200 OK`.
  - If it does not exist, create the record and return `201 Created`.
  - Unique constraint recommended on `['doctor', 'parameter']` (case-insensitive).

---

## 8. Last Case Follow-Up Prescription Hydration Contract

### 8.1 Fetch Last Prescription for Patient
- **Endpoint:** `GET /apiV1/prescription/`
- **Query Parameters:**
  - `patient=<patient_id>`
  - `doctor=<doctor_id>`
  - `ordering=-created_at`
  - `limit=1`
- **Status Code:** `200 OK`

### 8.2 Expected Full Payload Structure
To ensure zero data loss when "Last Case follow up" is clicked, the prescription object should contain all populated clinical sections:
```json
[
  {
    "id": 501,
    "patient": 1234,
    "doctor": 105,
    "created_at": "2026-09-10T14:30:00Z",
    "submitted_at": "2026-09-10T14:45:00Z",
    "prescription": {
      "medical_history": ["Hypertension", "Type 2 Diabetes"],
      "vital_sign": {
        "weight": "72",
        "weight_unit": "kg",
        "height": "174",
        "height_unit": "cm",
        "high_bp": "120",
        "low_bp": "80",
        "pulse": "72",
        "temperature": "98.4",
        "temperature_unit": "°F",
        "spo2": "99",
        "respiratory_rate": "16",
        "glucose_level": "110",
        "blood_group": "B+"
      },
      "complaints": [
        { "id": 1, "symptomes": "Fever", "label": "Fever" },
        { "id": 2, "symptomes": "Headache", "label": "Headache" }
      ],
      "findings": ["Throat congested", "Normal chest"],
      "diagnosis": [
        { "id": 10, "symptomes": "Acute URTI", "label": "Acute URTI" }
      ],
      "prescription": [
        {
          "id": 1001,
          "drug_name": "PARACETAMOL 650MG TAB",
          "type": "TAB",
          "frequency": "TDS",
          "Intake": "After Food",
          "durationNumber": 5,
          "duration": "5 Days",
          "durationType": "days"
        }
      ],
      "investigations": [
        {
          "parameter": "Complete Blood Count (CBC)",
          "result": "",
          "unit": "cells/mcL",
          "ref_range": "4000 - 11000"
        }
      ],
      "advice": ["Rest well", "Drink plenty of water"],
      "instruction": ["Complete the full course of medicines"],
      "tests_for_next_visit": ["Fasting blood sugar (fbs)"],
      "follow_up_date": "2026-09-17",
      "followup_note": "Review in clinic with blood reports",
      "medicinal_note": "Monitor temperature daily",
      "summary": "Patient presented with acute fever and headache..."
    }
  }
]
```
