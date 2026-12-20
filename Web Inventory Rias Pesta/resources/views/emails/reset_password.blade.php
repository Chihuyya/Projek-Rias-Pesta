<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Reset Kata Sandi</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1C1917; line-height: 1.6;">
    <h2 style="color: #800020;">Rias Pesta Inventory</h2>
    <p>Halo {{ $akun->nama }},</p>
    <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Administrator Anda.</p>
    <p>Silakan buka tautan berikut untuk membuat kata sandi baru (berlaku {{ $masaBerlakuMenit }} menit dan hanya dapat digunakan satu kali):</p>
    <p>
        <a href="{{ $tautanReset }}" style="display: inline-block; padding: 10px 18px; background: #800020; color: #ffffff; text-decoration: none; border-radius: 8px;">
            Atur Ulang Kata Sandi
        </a>
    </p>
    <p>Atau salin tautan ini: {{ $tautanReset }}</p>
    <p>Jika Anda tidak merasa meminta pengaturan ulang kata sandi, abaikan email ini.</p>
</body>
</html>
