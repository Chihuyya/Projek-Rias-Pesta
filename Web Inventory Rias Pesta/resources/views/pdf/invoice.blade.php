<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Invoice {{ $invoice->nomor_invoice }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1C1917; }
        h1 { color: #800020; font-size: 20px; margin: 0 0 4px 0; }
        .sub { color: #57534E; font-size: 10px; margin-bottom: 16px; }
        .box { border: 1px solid #E7E5E4; background: #FAF7F2; padding: 10px 12px; margin-bottom: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #D6D3D1; padding: 7px 8px; text-align: left; }
        th { background-color: #FAF7F2; font-size: 10px; text-transform: uppercase; }
        .num { text-align: right; white-space: nowrap; }
        .summary { margin-top: 14px; width: 55%; margin-left: auto; }
        .summary td { border: none; padding: 4px 8px; }
        .summary tr.total td { border-top: 1px solid #1C1917; font-weight: bold; }
    </style>
</head>
<body>
    <h1>INVOICE — Rias Pesta Wedding Organizer</h1>
    <div class="sub">{{ $invoice->nomor_invoice }} | Status: {{ $invoice->status_pembayaran }}</div>

    <div class="box">
        <strong>Nomor Pesanan:</strong> {{ $pesanan->nomor_pesanan }}<br>
        <strong>Nama Customer:</strong> {{ $pesanan->nama_customer }}<br>
        <strong>Nomor WhatsApp:</strong> {{ $pesanan->nomor_whatsapp }}<br>
        <strong>Tanggal Acara:</strong> {{ $pesanan->tanggal_acara ? $pesanan->tanggal_acara->locale('id')->translatedFormat('d F Y') : 'Belum pasti' }}<br>
        <strong>Lokasi Acara:</strong> {{ $pesanan->lokasi_acara }}
    </div>

    <table>
        <thead>
            <tr>
                <th>Item</th>
                <th class="num">Jumlah</th>
                <th class="num">Harga Satuan</th>
                <th class="num">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($pesanan->details as $item)
                <tr>
                    <td>{{ $item->nama_item }}</td>
                    <td class="num">{{ $item->jumlah }}</td>
                    <td class="num">Rp{{ number_format($item->harga_satuan, 0, ',', '.') }}</td>
                    <td class="num">Rp{{ number_format($item->subtotal, 0, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="summary">
        <tr>
            <td>Total Harga</td>
            <td class="num">Rp{{ number_format($invoice->total_harga, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>Nominal DP (50%)</td>
            <td class="num">Rp{{ number_format($invoice->nominal_dp, 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td>Total Dibayar</td>
            <td class="num">Rp{{ number_format($invoice->total_dibayar, 0, ',', '.') }}</td>
        </tr>
        <tr class="total">
            <td>Sisa Tagihan</td>
            <td class="num">Rp{{ number_format($invoice->sisa_tagihan, 0, ',', '.') }}</td>
        </tr>
    </table>
</body>
</html>
