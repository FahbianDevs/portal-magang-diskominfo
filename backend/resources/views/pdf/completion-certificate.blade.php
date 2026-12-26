<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 36px; }
        body { color: #1e293b; font-family: DejaVu Sans, sans-serif; text-align: center; }
        .certificate { border: 8px double #2563eb; min-height: 470px; padding: 42px; page-break-after: always; }
        .certificate:last-child { page-break-after: auto; }
        .eyebrow { color: #2563eb; font-size: 14px; font-weight: bold; letter-spacing: 3px; text-transform: uppercase; }
        h1 { color: #0f172a; font-size: 32px; margin: 28px 0 8px; }
        .name { color: #1d4ed8; font-size: 28px; font-weight: bold; margin: 28px 0 10px; }
        .body { font-size: 15px; line-height: 1.8; margin: 24px auto; max-width: 680px; }
        .signature { margin: 42px 0 0 auto; width: 260px; }
        .serial { color: #64748b; font-size: 11px; margin-top: 28px; }
    </style>
</head>
<body>
@foreach ($recipients as $index => $recipient)
    <section class="certificate">
        <div class="eyebrow">Dinas Komunikasi dan Informatika</div>
        <h1>Sertifikat Penyelesaian Praktik Kerja Lapangan</h1>
        <div class="body">Dengan ini menerangkan bahwa:</div>
        <div class="name">{{ $recipient['name'] }}</div>
        <div>{{ $recipient['role'] }}</div>
        @if ($recipient['identifier'])
            <div>Nomor identitas: {{ $recipient['identifier'] }}</div>
        @endif
        <div class="body">
            telah menyelesaikan kegiatan Magang/Praktik Kerja Lapangan pada
            {{ $pendaftaran->bidang?->nama_bidang ?? 'Diskominfo' }}
            selama periode {{ $pendaftaran->tgl_mulai?->format('d-m-Y') }}
            sampai {{ $pendaftaran->tgl_selesai?->format('d-m-Y') }}.
        </div>
        <div class="signature">
            <div>{{ $generatedAt->format('d-m-Y') }}</div>
            <div>{{ $signatoryTitle }}</div>
            <br><br><br>
            <strong>{{ $signatoryName }}</strong>
        </div>
        <div class="serial">No. Registrasi: {{ $pendaftaran->nomor_registrasi }} / {{ $index + 1 }}</div>
    </section>
@endforeach
</body>
</html>
