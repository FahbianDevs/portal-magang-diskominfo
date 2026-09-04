<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Surat Balasan PKL - Diskominfo</title>
    <style>
        @page {
            margin: 2.5cm 2.5cm 2.5cm 2.5cm;
        }
        body {
            font-family: 'Times New Roman', Times, serif;
            font-size: 12pt;
            line-height: 1.5;
            color: #000000;
        }
        .header {
            text-align: center;
            border-bottom: 3px double #000000;
            padding-bottom: 10px;
            margin-bottom: 20px;
            position: relative;
        }
        .header h1 {
            font-size: 16pt;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
        }
        .header h2 {
            font-size: 14pt;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
        }
        .header p {
            font-size: 10pt;
            margin: 2px 0 0 0;
        }
        .letter-info {
            width: 100%;
            margin-bottom: 20px;
        }
        .letter-info td {
            vertical-align: top;
            padding: 2px 0;
        }
        .content {
            text-align: justify;
            margin-bottom: 20px;
        }
        .table-peserta {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        .table-peserta th, .table-peserta td {
            border: 1px solid #000000;
            padding: 6px 10px;
            text-align: left;
            font-size: 11pt;
        }
        .table-peserta th {
            background-color: #f0f0f0;
            font-weight: bold;
        }
        .signature {
            float: right;
            width: 250px;
            text-align: center;
            margin-top: 30px;
        }
        .signature .title {
            margin-bottom: 70px;
        }
        .signature .name {
            font-weight: bold;
            text-decoration: underline;
        }
        .clear {
            clear: both;
        }
    </style>
</head>
<body>

<div class="header">
    <h1>PEMERINTAH KOTA / KABUPATEN</h1>
    <h2>DINAS KOMUNIKASI DAN INFORMATIKA</h2>
    <p>Jl. Perkantoran Pemerintah No. 1, Telp. (021) 1234567 | Email: diskominfo@pemerintah.go.id</p>
</div>

<table class="letter-info">
    <tr>
        <td style="width: 80px;">Nomor</td>
        <td style="width: 10px;">:</td>
        <td>{{ $letter->nomor_surat }}</td>
        <td style="text-align: right;">{{ \Carbon\Carbon::parse($letter->generated_at ?? now())->translatedFormat('d F Y') }}</td>
    </tr>
    <tr>
        <td>Lampiran</td>
        <td>:</td>
        <td colspan="2">-</td>
    </tr>
    <tr>
        <td>Perihal</td>
        <td>:</td>
        <td colspan="2"><strong>Persetujuan Praktik Kerja Lapangan (PKL) / Magang</strong></td>
    </tr>
</table>

<div style="margin-top: 15px; margin-bottom: 20px;">
    <p style="margin: 0;">Kepada Yth.</p>
    <p style="margin: 0; font-weight: bold;">Pimpinan / Koordinator PKL {{ $pendaftaran->user->profile?->institusi ?? 'Institusi Pendidikan' }}</p>
    <p style="margin: 0;">di Tempat</p>
</div>

<div class="content">
    <p>Dengan hormat,</p>
    <p>
        Menindaklanjuti permohonan Praktik Kerja Lapangan (PKL) / Magang yang telah diajukan kepada Dinas Komunikasi dan Informatika, dengan ini kami sampaikan bahwa kami <strong>MENYETUJUI / MENERIMA</strong> permohonan tersebut untuk dilaksanakan pada:
    </p>
    
    <table style="margin-left: 20px; margin-bottom: 15px;">
        <tr>
            <td style="width: 150px;">Bidang Penempatan</td>
            <td style="width: 10px;">:</td>
            <td><strong>{{ $pendaftaran->bidang->nama_bidang }}</strong></td>
        </tr>
        <tr>
            <td>Periode Pelaksanaan</td>
            <td>:</td>
            <td><strong>{{ \Carbon\Carbon::parse($pendaftaran->tgl_mulai)->translatedFormat('d F Y') }} s.d. {{ \Carbon\Carbon::parse($pendaftaran->tgl_selesai)->translatedFormat('d F Y') }}</strong></td>
        </tr>
        @if($pendaftaran->isGroup() && $pendaftaran->group_name)
        <tr>
            <td>Nama Kelompok</td>
            <td>:</td>
            <td><strong>{{ $pendaftaran->group_name }}</strong></td>
        </tr>
        @endif
    </table>

    <p>Adapun data mahasiswa / siswa yang diterima adalah sebagai berikut:</p>

    <table class="table-peserta">
        <thead>
            <tr>
                <th style="width: 40px; text-align: center;">No</th>
                <th>Nama Lengkap</th>
                <th>NIM / NISN</th>
                <th>Jurusan / Program Studi</th>
                @if($pendaftaran->isGroup())
                <th>Peran</th>
                @endif
            </tr>
        </thead>
        <tbody>
            @if($pendaftaran->isGroup() && $pendaftaran->members->count() > 0)
                @foreach($pendaftaran->members as $index => $member)
                <tr>
                    <td style="text-align: center;">{{ $index + 1 }}</td>
                    <td>{{ $member->name }}</td>
                    <td>{{ $member->nim }}</td>
                    <td>{{ $member->study_program ?? '-' }}</td>
                    <td>{{ $member->role === 'leader' ? 'Ketua' : 'Anggota' }}</td>
                </tr>
                @endforeach
            @else
                <tr>
                    <td style="text-align: center;">1</td>
                    <td>{{ $pendaftaran->user->profile?->nama_lengkap ?? $pendaftaran->user->email }}</td>
                    <td>{{ $pendaftaran->user->profile?->nik_nisn_nim ?? '-' }}</td>
                    <td>{{ $pendaftaran->user->profile?->jurusan ?? '-' }}</td>
                </tr>
            @endif
        </tbody>
    </table>

    <p>
        Peserta magang diwajibkan mematuhi seluruh peraturan dan tata tertib yang berlaku di Dinas Komunikasi dan Informatika selama periode kegiatan berlangsung.
    </p>
    <p>
        Demikian surat persetujuan ini disampaikan untuk dapat dipergunakan sebagaimana mestinya. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.
    </p>
</div>

<div class="signature">
    <div class="title">{{ $letter->signatory_title ?? 'Kepala Dinas' }}</div>
    <div class="name">{{ $letter->signatory_name ?? 'Kepala Dinas Komunikasi dan Informatika' }}</div>
</div>

<div class="clear"></div>

</body>
</html>
