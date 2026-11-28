# Welldone Health — Vaccination & Growth Chart Settings Backend API Specification

**Document Version:** 1.0.0  
**Target Backend Team:** Django REST Framework / Python API Developers  
**Target Environment:** Staging & Production (`/apiV1/`)  
**Date:** October 2026  

---

## 1. Executive Summary

To provide pediatricians and clinic doctors with the same level of customization as the **Prescription (RX) Settings**, two independent configuration modules have been added to the frontend:

1. **Vaccination Chart Settings** (`/config/vaccination-chart`)
2. **Growth Chart Settings** (`/config/growth-chart`)

Both settings pages are located immediately below **RX Settings** in the settings sidebar navigation.

This document details the backend REST API endpoints, database schemas (Django ORM), request/response specifications, multipart file upload requirements, and authorization rules needed to persist and retrieve these settings per doctor.

---

## 2. Architecture & API Design Principles

- **Base URL Prefix:** `/apiV1/`
- **Authentication:** Standard Bearer token or session cookie via HTTP header `Authorization: Bearer <token>`.
- **Multi-Tenancy:** Settings are keyed per `doctor_id` (Primary Key / Foreign Key to Doctor model).
- **Default Fallback:** If a doctor has not yet configured custom settings, `GET` must return the standard pediatric default settings with `200 OK` rather than throwing a `404`.
- **File Uploads:** Endpoints accept `multipart/form-data` to support custom clinic letterhead header images, footer images, and doctor digital signatures.
- **Idempotency:** Both `POST` (upsert) and `PUT` are supported. If a settings record already exists for the doctor, the backend must update the existing row rather than duplicating it.

---

## 3. Module 1: Vaccination Chart Settings API

### 3.1 Endpoint Summary

| Method | Endpoint | Description | Content-Type |
| :--- | :--- | :--- | :--- |
| `GET` | `/apiV1/vaccination-chart-settings/<doctor_id>/` | Fetch doctor's vaccination chart settings | `application/json` |
| `POST` | `/apiV1/vaccination-chart-settings/` | Create or update vaccination settings | `multipart/form-data` / `application/json` |
| `PUT` | `/apiV1/vaccination-chart-settings/<doctor_id>/` | Update vaccination settings | `multipart/form-data` / `application/json` |
| `PATCH` | `/apiV1/vaccination-chart-settings/<doctor_id>/` | Partial update of specific fields | `application/json` |

---

### 3.2 `GET /apiV1/vaccination-chart-settings/<doctor_id>/`

#### Request Parameters
- `doctor_id` *(Path, Integer or String, Required)*: Doctor identifier (e.g. `195`).

#### Response: `200 OK`
```json
{
  "status": true,
  "message": "Vaccination chart settings fetched successfully",
  "data": {
    "id": 12,
    "doctor": 195,
    "template": "template1",
    "schedule_standard": "iap",
    "page_size": "A4",
    "orientation": "landscape",
    "font_size": 13,
    "top_margin": 0.8,
    "bottom_margin": 0.8,
    "left_margin": 1.0,
    "right_margin": 1.0,
    "communication_language": "en",

    "show_header_details": true,
    "show_footer_details": true,
    "header_height": 0,
    "use_header_height": false,
    "footer_height": 0,
    "use_footer_height": false,
    "header_image": "https://s3.amazonaws.com/welldone-media/headers/doc_195_vac_header.png",
    "footer_image": null,
    "use_custom_watermark": true,
    "watermark_intensity": 25,

    "show_doctor_signature": true,
    "signature": "https://s3.amazonaws.com/welldone-media/signatures/doc_195_signature.png",
    "show_qr_code": true,

    "show_brand_name": true,
    "show_batch_number": true,
    "show_given_by": true,
    "show_site_and_route": true,
    "show_adverse_reaction_notes": true,
    "show_upcoming_alerts": true,
    "show_optional_vaccines": true,
    "highlight_current_age_group": true,
    "show_completed_dose_progress": true,
    "notify_overdue_days": 15,
    "created_at": "2026-10-01T10:15:30Z",
    "updated_at": "2026-10-09T18:20:00Z"
  }
}
```

---

### 3.3 `POST /apiV1/vaccination-chart-settings/` & `PUT /apiV1/vaccination-chart-settings/<doctor_id>/`

#### Request Fields (`multipart/form-data` or `application/json`)

| Field Name | Type | Constraints / Choices | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `doctor` / `doctor_id` | Integer | Required, Foreign Key to Doctor | — | ID of the doctor |
| `template` | String | `template1`, `template2`, `template3`, `template4` | `template1` | Selected visual template layout |
| `schedule_standard` | String | `iap`, `nis`, `who`, `cdc` | `iap` | Immunization schedule standard |
| `page_size` | String | `A4`, `Letter` | `A4` | Paper size |
| `orientation` | String | `landscape`, `portrait` | `landscape` | Print orientation |
| `font_size` | Integer | Min: 8, Max: 18 | `13` | Base typography font size in px |
| `font_family` | String | `'Inter, sans-serif'`, `'Roboto, sans-serif'`, `'Poppins, sans-serif'`, etc. | `'Inter, sans-serif'` | Typeface family for the printed chart |
| `line_height` | Float | 1.1 to 2.0 | `1.4` | Line height and text density scale |
| `table_density` | String | `'compact'`, `'normal'`, `'spacious'` | `'normal'` | Row padding density |
| `accent_color` | String | Hex color string (e.g. `"#4F46E5"`, `"#0284C7"`) | `"#4F46E5"` | Primary clinical accent color for headers & badges |
| `table_striping` | Boolean | `true`, `false` | `true` | Alternating zebra row background colors |
| `table_header_style` | String | `'filled'`, `'outline'` | `'filled'` | Solid accent background vs outline for table headers |
| `border_radius` | Integer | 0, 4, 8 | `8` | Sheet corner radius in px |
| `top_margin` | Float | Min: 0.0, Max: 5.0 | `0.8` | Margin in cm |
| `bottom_margin` | Float | Min: 0.0, Max: 5.0 | `0.8` | Margin in cm |
| `left_margin` | Float | Min: 0.0, Max: 5.0 | `1.0` | Margin in cm |
| `right_margin` | Float | Min: 0.0, Max: 5.0 | `1.0` | Margin in cm |
| `communication_language` | String | `en`, `hi`, `mr`, `gu`, `te`, `ta`, etc. | `en` | Chart output language |
| `show_header_details` | Boolean | `true`, `false` | `true` | Show clinic & doctor header block |
| `show_footer_details` | Boolean | `true`, `false` | `true` | Show clinic address & phone in footer |
| `use_header_height` | Boolean | `true`, `false` | `false` | Enable blank space for pre-printed paper |
| `header_height` | Integer | 0 to 250 px | `0` | Reserved height for pre-printed letterhead |
| `use_footer_height` | Boolean | `true`, `false` | `false` | Enable blank space for bottom pre-print |
| `footer_height` | Integer | 0 to 200 px | `0` | Reserved bottom height |
| `use_custom_watermark` | Boolean | `true`, `false` | `true` | Show clinic watermark in background |
| `watermark_intensity` | Integer | 5 to 60 | `25` | Watermark opacity percentage |
| `watermark_type` | String | `'logo'`, `'text'` | `'logo'` | Watermark format: logo emblem or custom text |
| `watermark_text` | String | Max 100 chars | `'WELLDONE CLINIC'` | Custom security watermark text |
| `watermark_angle` | String | `'diagonal'`, `'horizontal'` | `'diagonal'` | Watermark rotation angle |
| `show_doctor_signature` | Boolean | `true`, `false` | `true` | Show doctor signature block |
| `doctor_designation` | String | Max 150 chars | `'Consultant Pediatrician'` | Professional title under doctor signature |
| `show_qr_code` | Boolean | `true`, `false` | `true` | Render verification QR code on printout |
| `qr_code_label` | String | Max 150 chars | `'Scan to verify digital record'` | Helper caption under QR code |
| `parent_instructions` | Text | Any length | Optional | Custom parent advisory / post-vaccine instructions |
| `show_next_visit_reminder` | Boolean | `true`, `false` | `true` | Display next scheduled appointment reminder banner |
| `show_brand_name` | Boolean | `true`, `false` | `true` | Display commercial vaccine brand column |
| `show_batch_number` | Boolean | `true`, `false` | `true` | Display vaccine lot / batch number |
| `show_given_by` | Boolean | `true`, `false` | `true` | Display nurse/doctor administrator name |
| `show_site_and_route` | Boolean | `true`, `false` | `true` | Display route (IM/Oral) and anatomical site |
| `show_adverse_reaction_notes` | Boolean | `true`, `false` | `true` | Display post-vaccination clinical remarks |
| `show_upcoming_alerts` | Boolean | `true`, `false` | `true` | Highlight overdue and upcoming dose badges |
| `show_optional_vaccines` | Boolean | `true`, `false` | `true` | Show non-mandatory / high-risk vaccines |
| `show_completed_dose_progress` | Boolean | `true`, `false` | `true` | Display overall completion progress bar |
| `notify_overdue_days` | Integer | 7 to 30 | `15` | Days threshold before dose marked overdue |
| `header_image` | File | Allowed: PNG, JPG, WEBP (< 5MB) | Optional | Custom letterhead header image |
| `footer_image` | File | Allowed: PNG, JPG, WEBP (< 5MB) | Optional | Custom letterhead footer image |
| `signature` | File | Allowed: PNG, JPG, WEBP (< 2MB) | Optional | Doctor scanned digital signature |

---

## 4. Module 2: Growth Chart Settings API

### 4.1 Endpoint Summary

| Method | Endpoint | Description | Content-Type |
| :--- | :--- | :--- | :--- |
| `GET` | `/apiV1/growth-chart-settings/<doctor_id>/` | Fetch doctor's growth chart settings | `application/json` |
| `POST` | `/apiV1/growth-chart-settings/` | Create or update growth chart settings | `multipart/form-data` / `application/json` |
| `PUT` | `/apiV1/growth-chart-settings/<doctor_id>/` | Update growth chart settings | `multipart/form-data` / `application/json` |
| `PATCH` | `/apiV1/growth-chart-settings/<doctor_id>/` | Partial update of specific fields | `application/json` |

---

### 4.2 `GET /apiV1/growth-chart-settings/<doctor_id>/`

#### Response: `200 OK`
```json
{
  "status": true,
  "message": "Growth chart settings fetched successfully",
  "data": {
    "id": 8,
    "doctor": 195,
    "template": "template1",
    "growth_standard": "who",
    "percentile_mode": "percentiles",
    "page_size": "A4",
    "orientation": "portrait",
    "font_size": 14,
    "top_margin": 0.5,
    "bottom_margin": 0.5,
    "left_margin": 1.0,
    "right_margin": 1.0,
    "communication_language": "en",

    "primary_weight_unit": "kg",
    "primary_height_unit": "cm",
    "show_unit_conversions": true,

    "show_weight_for_age": true,
    "show_height_for_age": true,
    "show_bmi_for_age": true,
    "show_head_circumference_for_age": true,
    "show_weight_for_height": true,

    "show_measurements_table": true,
    "show_growth_velocity": true,
    "show_nutritional_classification": true,
    "show_doctor_advice_box": true,
    "show_patient_barcode": true,
    "show_percentile_grid_lines": true,

    "show_header_details": true,
    "show_footer_details": true,
    "header_height": 0,
    "use_header_height": false,
    "footer_height": 0,
    "use_footer_height": false,
    "header_image": null,
    "footer_image": null,
    "use_custom_watermark": true,
    "watermark_intensity": 25,

    "show_doctor_signature": true,
    "doctor_designation": "Consultant Pediatrician",
    "signature": "https://s3.amazonaws.com/welldone-media/signatures/doc_195_signature.png",
    "created_at": "2026-10-01T10:15:30Z",
    "updated_at": "2026-10-09T18:20:00Z"
  }
}
```

---

### 4.3 `POST /apiV1/growth-chart-settings/` & `PUT /apiV1/growth-chart-settings/<doctor_id>/`

#### Request Fields (`multipart/form-data` or `application/json`)

| Field Name | Type | Constraints / Choices | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `doctor` / `doctor_id` | Integer | Required, Foreign Key to Doctor | — | ID of the doctor |
| `template` | String | `template1`, `template2`, `template3`, `template4` | `template1` | Selected report template |
| `growth_standard` | String | `who`, `iap`, `cdc` | `who` | Clinical standard curves reference |
| `percentile_mode` | String | `percentiles`, `zscores` | `percentiles` | Curves plotted as Percentiles or Z-Scores |
| `page_size` | String | `A4`, `Letter` | `A4` | Paper format |
| `orientation` | String | `portrait`, `landscape` | `portrait` | Paper print orientation |
| `font_size` | Integer | Min: 8, Max: 18 | `14` | Base font size in px |
| `font_family` | String | `'Inter, sans-serif'`, `'Roboto, sans-serif'`, `'Poppins, sans-serif'`, etc. | `'Inter, sans-serif'` | Typeface family for the printed growth chart |
| `line_height` | Float | 1.1 to 2.0 | `1.45` | Line height scale |
| `table_density` | String | `'compact'`, `'normal'`, `'spacious'` | `'normal'` | Measurements table row padding density |
| `accent_color` | String | Hex color string (e.g. `"#0284C7"`, `"#4F46E5"`) | `"#0284C7"` | Primary pediatric accent theme color |
| `table_striping` | Boolean | `true`, `false` | `true` | Alternating zebra row background colors |
| `table_header_style` | String | `'filled'`, `'outline'` | `'filled'` | Solid accent background vs outline for table headers |
| `border_radius` | Integer | 0, 4, 8 | `8` | Sheet corner radius in px |
| `top_margin` | Float | Min: 0.0, Max: 5.0 | `0.5` | Margin in cm |
| `bottom_margin` | Float | Min: 0.0, Max: 5.0 | `0.5` | Margin in cm |
| `left_margin` | Float | Min: 0.0, Max: 5.0 | `1.0` | Margin in cm |
| `right_margin` | Float | Min: 0.0, Max: 5.0 | `1.0` | Margin in cm |
| `primary_weight_unit` | String | `kg`, `lbs` | `kg` | Primary weight unit for charts & tables |
| `primary_height_unit` | String | `cm`, `in` | `cm` | Primary height / length unit |
| `show_unit_conversions` | Boolean | `true`, `false` | `true` | Display dual metric and imperial values |
| `show_weight_for_age` | Boolean | `true`, `false` | `true` | Plot Weight-for-Age curve |
| `show_height_for_age` | Boolean | `true`, `false` | `true` | Plot Height/Length-for-Age curve |
| `show_bmi_for_age` | Boolean | `true`, `false` | `true` | Plot BMI-for-Age curve |
| `show_head_circumference_for_age` | Boolean | `true`, `false` | `true` | Plot Head Circumference (OFC) curve |
| `show_weight_for_height` | Boolean | `true`, `false` | `true` | Plot Weight-for-Height/Length curve |
| `show_measurements_table` | Boolean | `true`, `false` | `true` | Display historical measurements table |
| `show_growth_velocity` | Boolean | `true`, `false` | `true` | Display monthly weight/height gain rate |
| `show_nutritional_classification` | Boolean | `true`, `false` | `true` | Display WHO Wasting & Stunting summary |
| `show_doctor_advice_box` | Boolean | `true`, `false` | `true` | Display dietary and developmental guidance |
| `clinical_notes` | Text | Any length | Optional | Default counseling advice note to parents |
| `show_next_visit_reminder` | Boolean | `true`, `false` | `true` | Display next scheduled anthropometry follow-up |
| `show_patient_barcode` | Boolean | `true`, `false` | `true` | Render machine-readable barcode / UHID |
| `show_percentile_grid_lines` | Boolean | `true`, `false` | `true` | Subtle grid lines on growth plot curves |
| `show_header_details` | Boolean | `true`, `false` | `true` | Show clinic & doctor header |
| `show_footer_details` | Boolean | `true`, `false` | `true` | Show clinic address & contact |
| `use_custom_watermark` | Boolean | `true`, `false` | `true` | Background watermark emblem or text |
| `watermark_intensity` | Integer | 5 to 60 | `25` | Watermark opacity percentage |
| `watermark_type` | String | `'logo'`, `'text'` | `'logo'` | Watermark format: logo emblem or custom text |
| `watermark_text` | String | Max 100 chars | `'GROWTH RECORD'` | Custom security watermark text |
| `watermark_angle` | String | `'diagonal'`, `'horizontal'` | `'diagonal'` | Watermark rotation angle |
| `doctor_designation` | String | Max 150 chars | `Consultant Pediatrician` | Official professional title on printout |
| `show_doctor_signature` | Boolean | `true`, `false` | `true` | Render signature block |
| `header_image` | File | Allowed: PNG, JPG, WEBP (< 5MB) | Optional | Custom letterhead header image |
| `footer_image` | File | Allowed: PNG, JPG, WEBP (< 5MB) | Optional | Custom letterhead footer image |
| `signature` | File | Allowed: PNG, JPG, WEBP (< 2MB) | Optional | Scanned doctor signature image |

---

## 5. Django Models Specification

Below is the recommended Django model implementation adhering to standard project architecture:

```python
# models.py in vaccination_settings / growth_settings app

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings

TEMPLATE_CHOICES = [
    ('template1', 'Template 1 (Clinical Standard)'),
    ('template2', 'Template 2 (Modern Dashboard)'),
    ('template3', 'Template 3 (Official Assessment)'),
    ('template4', 'Template 4 (Compact Table)'),
]

SCHEDULE_CHOICES = [
    ('iap', 'Indian Academy of Pediatrics (IAP)'),
    ('nis', 'National Immunization Schedule (NIS)'),
    ('who', 'World Health Organization (WHO)'),
    ('cdc', 'CDC Guidelines'),
]

GROWTH_STANDARD_CHOICES = [
    ('who', 'WHO Child Growth Standards'),
    ('iap', 'IAP Revised Growth Charts'),
    ('cdc', 'CDC Growth Reference'),
]

PERCENTILE_MODE_CHOICES = [
    ('percentiles', 'Standard Percentiles'),
    ('zscores', 'Z-Scores / SD'),
]

PAGE_SIZE_CHOICES = [
    ('A4', 'A4 Standard'),
    ('Letter', 'US Letter'),
]

ORIENTATION_CHOICES = [
    ('landscape', 'Landscape'),
    ('portrait', 'Portrait'),
]


class VaccinationChartSetting(models.Model):
    doctor = models.OneToOneField(
        'doctor.Doctor',  # or settings.AUTH_USER_MODEL
        on_delete=models.CASCADE,
        related_name='vaccination_chart_setting'
    )
    template = models.CharField(max_length=20, choices=TEMPLATE_CHOICES, default='template1')
    schedule_standard = models.CharField(max_length=20, choices=SCHEDULE_CHOICES, default='iap')
    page_size = models.CharField(max_length=10, choices=PAGE_SIZE_CHOICES, default='A4')
    orientation = models.CharField(max_length=10, choices=ORIENTATION_CHOICES, default='landscape')
    font_size = models.PositiveSmallIntegerField(
        default=13,
        validators=[MinValueValidator(8), MaxValueValidator(18)]
    )
    font_family = models.CharField(max_length=60, default='Inter, sans-serif')
    line_height = models.FloatField(default=1.4)
    table_density = models.CharField(max_length=15, default='normal')  # compact, normal, spacious
    accent_color = models.CharField(max_length=10, default='#4F46E5')
    table_striping = models.BooleanField(default=True)
    table_header_style = models.CharField(max_length=15, default='filled')  # filled, outline
    border_radius = models.PositiveSmallIntegerField(default=8)

    top_margin = models.FloatField(default=0.8, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    bottom_margin = models.FloatField(default=0.8, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    left_margin = models.FloatField(default=1.0, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    right_margin = models.FloatField(default=1.0, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    communication_language = models.CharField(max_length=10, default='en')

    # Header, Footer & Branding
    show_header_details = models.BooleanField(default=True)
    show_footer_details = models.BooleanField(default=True)
    header_height = models.PositiveSmallIntegerField(default=0)
    use_header_height = models.BooleanField(default=False)
    footer_height = models.PositiveSmallIntegerField(default=0)
    use_footer_height = models.BooleanField(default=False)
    header_image = models.ImageField(upload_to='vaccination/headers/', null=True, blank=True)
    footer_image = models.ImageField(upload_to='vaccination/footers/', null=True, blank=True)
    use_custom_watermark = models.BooleanField(default=True)
    watermark_intensity = models.PositiveSmallIntegerField(default=25)
    watermark_type = models.CharField(max_length=10, default='logo')  # logo, text
    watermark_text = models.CharField(max_length=100, default='WELLDONE CLINIC')
    watermark_angle = models.CharField(max_length=15, default='diagonal')  # diagonal, horizontal

    # Signature, QR & Clinical Instructions
    signature = models.ImageField(upload_to='vaccination/signatures/', null=True, blank=True)
    show_doctor_signature = models.BooleanField(default=True)
    doctor_designation = models.CharField(max_length=150, default='Consultant Pediatrician')
    show_qr_code = models.BooleanField(default=True)
    qr_code_label = models.CharField(max_length=150, default='Scan to verify digital record')
    parent_instructions = models.TextField(blank=True, default='Please bring this card on every immunization visit. Report any adverse reactions promptly.')
    show_next_visit_reminder = models.BooleanField(default=True)

    # Column and Clinical Toggles
    show_brand_name = models.BooleanField(default=True)
    show_batch_number = models.BooleanField(default=True)
    show_given_by = models.BooleanField(default=True)
    show_site_and_route = models.BooleanField(default=True)
    show_adverse_reaction_notes = models.BooleanField(default=True)
    show_upcoming_alerts = models.BooleanField(default=True)
    show_optional_vaccines = models.BooleanField(default=True)
    highlight_current_age_group = models.BooleanField(default=True)
    show_completed_dose_progress = models.BooleanField(default=True)
    notify_overdue_days = models.PositiveSmallIntegerField(default=15)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'vaccination_chart_settings'
        verbose_name = 'Vaccination Chart Setting'
        verbose_name_plural = 'Vaccination Chart Settings'

    def __str__(self):
        return f"Vaccination Settings - Doctor {self.doctor_id}"


class GrowthChartSetting(models.Model):
    doctor = models.OneToOneField(
        'doctor.Doctor',
        on_delete=models.CASCADE,
        related_name='growth_chart_setting'
    )
    template = models.CharField(max_length=20, choices=TEMPLATE_CHOICES, default='template1')
    growth_standard = models.CharField(max_length=20, choices=GROWTH_STANDARD_CHOICES, default='who')
    percentile_mode = models.CharField(max_length=20, choices=PERCENTILE_MODE_CHOICES, default='percentiles')
    page_size = models.CharField(max_length=10, choices=PAGE_SIZE_CHOICES, default='A4')
    orientation = models.CharField(max_length=10, choices=ORIENTATION_CHOICES, default='portrait')
    font_size = models.PositiveSmallIntegerField(
        default=14,
        validators=[MinValueValidator(8), MaxValueValidator(18)]
    )
    font_family = models.CharField(max_length=60, default='Inter, sans-serif')
    line_height = models.FloatField(default=1.45)
    table_density = models.CharField(max_length=15, default='normal')  # compact, normal, spacious
    accent_color = models.CharField(max_length=10, default='#0284C7')
    table_striping = models.BooleanField(default=True)
    table_header_style = models.CharField(max_length=15, default='filled')  # filled, outline
    border_radius = models.PositiveSmallIntegerField(default=8)

    top_margin = models.FloatField(default=0.5, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    bottom_margin = models.FloatField(default=0.5, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    left_margin = models.FloatField(default=1.0, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    right_margin = models.FloatField(default=1.0, validators=[MinValueValidator(0.0), MaxValueValidator(5.0)])
    communication_language = models.CharField(max_length=10, default='en')

    # Units
    primary_weight_unit = models.CharField(max_length=5, default='kg')  # kg or lbs
    primary_height_unit = models.CharField(max_length=5, default='cm')  # cm or in
    show_unit_conversions = models.BooleanField(default=True)

    # Tracked Curves
    show_weight_for_age = models.BooleanField(default=True)
    show_height_for_age = models.BooleanField(default=True)
    show_bmi_for_age = models.BooleanField(default=True)
    show_head_circumference_for_age = models.BooleanField(default=True)
    show_weight_for_height = models.BooleanField(default=True)

    # Sections & Clinical Analytics
    show_measurements_table = models.BooleanField(default=True)
    show_growth_velocity = models.BooleanField(default=True)
    show_nutritional_classification = models.BooleanField(default=True)
    show_doctor_advice_box = models.BooleanField(default=True)
    clinical_notes = models.TextField(blank=True, default='Normal pediatric growth velocity observed. Continued balanced dietary intake recommended.')
    show_next_visit_reminder = models.BooleanField(default=True)
    show_patient_barcode = models.BooleanField(default=True)
    show_percentile_grid_lines = models.BooleanField(default=True)

    # Header, Footer & Branding
    show_header_details = models.BooleanField(default=True)
    show_footer_details = models.BooleanField(default=True)
    header_height = models.PositiveSmallIntegerField(default=0)
    use_header_height = models.BooleanField(default=False)
    footer_height = models.PositiveSmallIntegerField(default=0)
    use_footer_height = models.BooleanField(default=False)
    header_image = models.ImageField(upload_to='growth_chart/headers/', null=True, blank=True)
    footer_image = models.ImageField(upload_to='growth_chart/footers/', null=True, blank=True)
    use_custom_watermark = models.BooleanField(default=True)
    watermark_intensity = models.PositiveSmallIntegerField(default=25)
    watermark_type = models.CharField(max_length=10, default='logo')  # logo, text
    watermark_text = models.CharField(max_length=100, default='GROWTH RECORD')
    watermark_angle = models.CharField(max_length=15, default='diagonal')  # diagonal, horizontal

    # Signature
    show_doctor_signature = models.BooleanField(default=True)
    doctor_designation = models.CharField(max_length=150, default='Consultant Pediatrician')
    signature = models.ImageField(upload_to='growth_chart/signatures/', null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'growth_chart_settings'
        verbose_name = 'Growth Chart Setting'
        verbose_name_plural = 'Growth Chart Settings'

    def __str__(self):
        return f"Growth Settings - Doctor {self.doctor_id}"
```

---

## 6. Django Views & Serializers Blueprint

```python
# views.py
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import VaccinationChartSetting, GrowthChartSetting
from .serializers import VaccinationChartSettingSerializer, GrowthChartSettingSerializer

class VaccinationChartSettingViewSet(viewsets.ModelViewSet):
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = VaccinationChartSettingSerializer
    lookup_field = 'doctor_id'

    def get_queryset(self):
        return VaccinationChartSetting.objects.all()

    def retrieve(self, request, doctor_id=None):
        setting, _ = VaccinationChartSetting.objects.get_or_create(doctor_id=doctor_id)
        serializer = self.get_serializer(setting)
        return Response({"status": True, "data": serializer.data})

    def create(self, request, *args, **kwargs):
        doctor_id = request.data.get('doctor') or request.data.get('doctor_id')
        if not doctor_id:
            return Response({"status": False, "message": "doctor ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        instance = VaccinationChartSetting.objects.filter(doctor_id=doctor_id).first()
        serializer = self.get_serializer(instance, data=request.data, partial=True) if instance else self.get_serializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response({"status": True, "message": "Saved successfully", "data": serializer.data}, status=status.HTTP_200_OK)
        return Response({"status": False, "errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
```

---

## 7. Frontend Integration Checklist

- [x] Dedicated route for Vaccination Settings: `/config/vaccination-chart`
- [x] Dedicated route for Growth Chart Settings: `/config/growth-chart`
- [x] Navbar links placed directly below **RX Settings** in settings menu
- [x] Split-view layout with live interactive print preview canvas
- [x] Instant local persistence via `localStorage` with multi-tab sync
- [x] Automatic fallback to local cache when backend endpoints are not yet deployed
- [x] Changes immediately reflected on patient vaccination matrix & growth report preview
- [x] Test printing emulation for both charts
- [x] Complete REST API & Django model specification file provided
