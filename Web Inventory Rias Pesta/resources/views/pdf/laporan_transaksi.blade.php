<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Transaksi Rias Pesta</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1C1917; }
        h1 { color: #800020; font-size: 18px; margin: 0 0 4px 0; }
        .meta { font-size: 10px; color: #57534E; margin-bottom: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #D6D3D1; padding: 6px 8px; text-align: left; }
        th { background-color: #FAF7F2; color: #1C1917; font-size: 10px; text-transform: uppercase; }
        .num { text-align: right; white-space: nowrap; }
        .empty { text-align: center; padding: 20px; color: #78716C; }
    </style>
</head>
<body>
    <h1>Laporan Transaksi — Rias Pesta Wedding Organizer</h1>
    <div class="meta">
        Periode Transfer: {{ $filters['periode_mulai'] ?: 'Awal' }} s/d {{ $filters['periode_selesai'] ?: 'Sekarang' }} |
        Status Pembayaran: {{ $filters['status_pembayaran'] }} |
        Status Pesanan: {{ $filters['status_pesanan'] }} |
        Dicetak: {{ $dicetakPada }}
    </div>

    <table>
        <thead>
            <tr>
                <th>Nomor Pesanan</th>
                <th>Nama Customer</th>
                <th>Tanggal Acara</th>
                <th class="num">Total Biaya</th>
                <th class="num">Nominal DP</th>
                <th class="num">Nominal Pelunasan</th>
                <th>Status Pembayaran</th>
                <th>Status Pesanan</th>
                <th>Tanggal Transaksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($rows as $row)
                <tr>
                    <td>{{ $row['nomorPesanan'] }}</td>
                    <td>{{ $row['customer'] }}</td>
                    <td>{{ $row['tanggalAcara'] }}</td>
                    <td class="num">Rp{{ number_format($row['total'], 0, ',', '.') }}</td>
                    <td class="num">Rp{{ number_format($row['dp'], 0, ',', '.') }}</td>
                    <td class="num">Rp{{ number_format($row['pelunasan'], 0, ',', '.') }}</td>
                    <td>{{ $row['statusPembayaran'] }}</td>
                    <td>{{ $row['statusPesanan'] }}</td>
                    <td>{{ collect($row['transaksi'])->pluck('label')->implode(', ') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="empty">Tidak ada transaksi pada periode yang dipilih.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
