<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>
        Reset Kata Sandi
    </title>
</head>

<body
    style="
        margin:0;
        padding:0;
        background:#f1f5f9;
        font-family:Arial, Helvetica, sans-serif;
        color:#0f172a;
    "
>

<table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="
        width:100%;
        background:#f1f5f9;
        padding:32px 15px;
    "
>
    <tr>
        <td align="center">

            <table
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
                style="
                    width:100%;
                    max-width:600px;
                    background:#ffffff;
                    border-radius:16px;
                    overflow:hidden;
                    box-shadow:0 4px 20px rgba(15,23,42,0.08);
                "
            >

                <!-- HEADER -->
                <tr>
                    <td
                        style="
                            background:#23467d;
                            padding:30px;
                            text-align:center;
                        "
                    >

                        <div
                            style="
                                display:inline-block;
                                background:#ffffff;
                                color:#23467d;
                                width:48px;
                                height:48px;
                                line-height:48px;
                                text-align:center;
                                border-radius:12px;
                                font-size:16px;
                                font-weight:800;
                                margin-bottom:15px;
                            "
                        >
                            DK
                        </div>

                        <h1
                            style="
                                margin:0;
                                color:#ffffff;
                                font-size:23px;
                                font-weight:800;
                                line-height:1.3;
                            "
                        >
                            Reset Kata Sandi
                        </h1>

                        <p
                            style="
                                color:#dbeafe;
                                font-size:13px;
                                margin:8px 0 0;
                                line-height:1.6;
                            "
                        >
                            Portal Magang & PKL Diskominfo
                            Kutai Kartanegara
                        </p>

                    </td>
                </tr>

                <!-- CONTENT -->
                <tr>
                    <td
                        style="
                            padding:36px 32px;
                        "
                    >

                        <p
                            style="
                                margin:0 0 16px;
                                font-size:15px;
                                color:#334155;
                                line-height:1.7;
                            "
                        >
                            Halo
                            <strong>
                                {{ $nama }}
                            </strong>,
                        </p>

                        <p
                            style="
                                margin:0 0 20px;
                                font-size:15px;
                                color:#475569;
                                line-height:1.7;
                            "
                        >
                            Kami menerima permintaan untuk
                            mengubah kata sandi akun Anda.
                        </p>

                        <p
                            style="
                                margin:0 0 26px;
                                font-size:15px;
                                color:#475569;
                                line-height:1.7;
                            "
                        >
                            Klik tombol berikut untuk membuat
                            kata sandi baru.
                        </p>

                        <!-- BUTTON -->
                        <table
                            width="100%"
                            cellpadding="0"
                            cellspacing="0"
                            border="0"
                            style="
                                margin:0 0 28px;
                            "
                        >
                            <tr>
                                <td align="center">

                                    <a
                                        href="{{ $resetUrl }}"
                                        target="_blank"

                                        style="
                                            display:inline-block;
                                            background:#2a4d87;
                                            color:#ffffff;
                                            text-decoration:none;
                                            font-size:15px;
                                            font-weight:700;
                                            padding:15px 30px;
                                            border-radius:10px;
                                        "
                                    >
                                        Ubah Kata Sandi
                                    </a>

                                </td>
                            </tr>
                        </table>

                        <div
                            style="
                                background:#f8fafc;
                                border:1px solid #e2e8f0;
                                border-radius:10px;
                                padding:16px;
                                margin-bottom:24px;
                            "
                        >

                            <p
                                style="
                                    margin:0;
                                    color:#64748b;
                                    font-size:13px;
                                    line-height:1.6;
                                "
                            >
                                Link reset kata sandi ini berlaku
                                selama <strong>60 menit</strong>.
                                Setelah digunakan, link tidak dapat
                                digunakan kembali.
                            </p>

                        </div>

                        <p
                            style="
                                margin:0 0 8px;
                                color:#64748b;
                                font-size:12px;
                                line-height:1.6;
                            "
                        >
                            Jika tombol di atas tidak dapat dibuka,
                            salin link berikut ke browser:
                        </p>

                        <p
                            style="
                                margin:0 0 24px;
                                padding:12px;
                                background:#f1f5f9;
                                border-radius:8px;
                                color:#2563eb;
                                font-size:11px;
                                line-height:1.6;
                                word-break:break-all;
                            "
                        >
                            {{ $resetUrl }}
                        </p>

                        <p
                            style="
                                margin:0;
                                color:#64748b;
                                font-size:13px;
                                line-height:1.7;
                            "
                        >
                            Jika Anda tidak pernah meminta reset
                            kata sandi, abaikan email ini.
                            Kata sandi akun Anda tidak akan berubah.
                        </p>

                    </td>
                </tr>

                <!-- FOOTER -->
                <tr>
                    <td
                        style="
                            padding:22px 30px;
                            background:#f8fafc;
                            border-top:1px solid #e2e8f0;
                            text-align:center;
                        "
                    >

                        <p
                            style="
                                margin:0 0 5px;
                                color:#475569;
                                font-size:12px;
                                font-weight:700;
                            "
                        >
                            Dinas Komunikasi dan Informatika
                            Kabupaten Kutai Kartanegara
                        </p>

                        <p
                            style="
                                margin:0;
                                color:#94a3b8;
                                font-size:11px;
                                line-height:1.6;
                            "
                        >
                            Portal Magang & Praktik Kerja Lapangan
                        </p>

                    </td>
                </tr>

            </table>

        </td>
    </tr>
</table>

</body>
</html>