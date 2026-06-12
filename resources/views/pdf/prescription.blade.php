<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Digital Prescription</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            margin: 0;
            padding: 0;
            color: #333;
            font-size: 14px;
        }
        .header {
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .logo {
            font-size: 24px;
            color: #3b82f6;
            font-weight: bold;
        }
        .doc-info {
            text-align: right;
            float: right;
            margin-top: -40px;
        }
        .patient-info {
            background-color: #f3f4f6;
            padding: 10px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .patient-table {
            width: 100%;
            border-collapse: collapse;
        }
        .patient-table td {
            padding: 5px;
        }
        .rx-container {
            margin-top: 30px;
        }
        .rx-title {
            font-size: 20px;
            color: #1e3a8a;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .med-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .med-table th, .med-table td {
            border-bottom: 1px solid #e5e7eb;
            padding: 10px;
            text-align: left;
        }
        .med-table th {
            background-color: #f9fafb;
            color: #1e3a8a;
        }
        .footer {
            position: fixed;
            bottom: 20px;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 11px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
        }
    </style>
</head>
<body>

    <div class="header">
        <span class="logo">MedPrecision</span>
        <div class="doc-info">
            <strong>{{ $prescription->doctor->name }}</strong><br>
            BMDC: {{ $prescription->doctor->bmdc_number }}<br>
            Telemedicine Department
        </div>
    </div>

    <div class="patient-info">
        <table class="patient-table">
            <tr>
                <td><strong>Patient name:</strong> {{ $prescription->patient->name }}</td>
                <td><strong>Age:</strong> {{ \Carbon\Carbon::parse($prescription->patient->dob)->age }} years</td>
                <td><strong>Gender:</strong> {{ ucfirst($prescription->patient->gender) }}</td>
            </tr>
            <tr>
                <td><strong>Date:</strong> {{ $prescription->created_at->format('d/m/Y') }}</td>
                <td><strong>Blood group:</strong> {{ $prescription->patient->blood_group ?? 'N/A' }}</td>
                <td><strong>Appointment ID:</strong> #{{ $prescription->appointment_id }}</td>
            </tr>
        </table>
    </div>

    <div>
        <strong>Symptoms:</strong><br>
        <p>{{ $prescription->symptoms }}</p>

        <strong>Diagnosis:</strong><br>
        <p>{{ $prescription->diagnosis }}</p>
    </div>

    <div class="rx-container">
        <span class="rx-title">Rx</span>
        <table class="med-table">
            <thead>
                <tr>
                    <th>Medicine (Brand)</th>
                    <th>Dosage</th>
                    <th>Duration</th>
                    <th>Instructions</th>
                </tr>
            </thead>
            <tbody>
                @foreach($prescription->prescriptionMedicines as $med)
                    <tr>
                        <td><strong>{{ $med->medicineBrand->brand_name }}</strong> ({{ $med->medicineBrand->medicine->generic_name }})</td>
                        <td>{{ $med->dosage }}</td>
                        <td>{{ $med->duration }}</td>
                        <td>{{ $med->instructions ?? 'N/A' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div>
        <strong>Advice:</strong><br>
        <p>{{ $prescription->advice ?? 'N/A' }}</p>

        <strong>Follow-up:</strong><br>
        <p>{{ $prescription->next_followup ? $prescription->next_followup->format('d/m/Y') : 'Not required' }}</p>
    </div>

    <div class="footer">
        This prescription was digitally generated and authorized via the MedPrecision platform.<br>
        Verification code: {{ md5($prescription->id) }}
    </div>

</body>
</html>
