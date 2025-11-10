    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    themeToggle.addEventListener('click', () => {
      body.classList.toggle('dark');
      themeToggle.textContent = body.classList.contains('dark') ? '☀️' : '🌙';
    });

    const inputs = ['daya', 'jam', 'hari'];
    const warnings = {
      daya: document.getElementById('warnDaya'),
      jam: document.getElementById('warnJam'),
      hari: document.getElementById('warnHari'),
      tarif: document.getElementById('warnTarif')
    };

    inputs.forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        const val = document.getElementById(id).value.trim();
        warnings[id].style.display = val === '' ? 'block' : 'none';
      });
    });

    document.getElementById('tarif').addEventListener('change', () => {
      const val = document.getElementById('tarif').value;
      warnings.tarif.style.display = val === '' ? 'block' : 'none';
    });

    function formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka);
    }

    function hitungBiaya() {
      const daya = parseFloat(document.getElementById('daya').value);
      const jam = parseFloat(document.getElementById('jam').value);
      const hari = parseFloat(document.getElementById('hari').value);
      const tarif = parseFloat(document.getElementById('tarif').value);

      if (!daya || !jam || !hari || !tarif) {
        inputs.forEach(id => {
          const val = document.getElementById(id).value.trim();
          warnings[id].style.display = val === '' ? 'block' : 'none';
        });
        warnings.tarif.style.display = tarif ? 'none' : 'block';
        document.getElementById('hasil').innerHTML = `<p style='color:#dc2626'>Lengkapi semua kolom untuk menghitung biaya.</p>`;
        document.getElementById('hasil').classList.remove('show');
        document.getElementById('btnPDF').disabled = true;
        return;
      }

      const kWhPerHari = (daya * jam) / 1000;
      const biayaHarian = kWhPerHari * tarif;
      const biayaBulanan = biayaHarian * hari;
      const nilaiPajak = biayaBulanan * 0.11;
      const total = biayaBulanan + nilaiPajak;

      const hasil = document.getElementById('hasil');
      hasil.innerHTML = `
        <p>Konsumsi energi per hari: <span class='highlight'>${kWhPerHari.toFixed(2)} kWh</span></p>
        <p>Biaya per hari: <span class='highlight'>${formatRupiah(biayaHarian)}</span></p>
        <p>Biaya per bulan (tanpa pajak): <span class='highlight'>${formatRupiah(biayaBulanan)}</span></p>
        <p>Pajak (11%): <span class='highlight'>${formatRupiah(nilaiPajak)}</span></p>
        <hr style='border:0;border-top:1px solid rgba(0,0,0,0.2);margin:10px 0;'>
        <p><strong>Total dengan pajak: <span class='highlight'>${formatRupiah(total)}</span></strong></p>
      `;
      hasil.classList.add('show');
      document.getElementById('btnPDF').disabled = false;
    }

    function resetForm() {
      document.getElementById('daya').value = '';
      document.getElementById('jam').value = '';
      document.getElementById('hari').value = '';
      document.getElementById('tarif').value = '';
      Object.values(warnings).forEach(w => w.style.display = 'none');
      const hasil = document.getElementById('hasil');
      hasil.innerHTML = `<p>Masukkan data di atas untuk menghitung biaya.</p>`;
      hasil.classList.remove('show');
      document.getElementById('btnPDF').disabled = true;
    }

    async function exportPDF() {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: [85, 200] });
      const hasil = document.getElementById('hasil').innerText.split('\n');
      const tanggal = new Date().toLocaleDateString('id-ID');

      doc.setFont('courier', 'normal');
      doc.setFontSize(10);
      doc.text('============================', 4, 10);
      doc.text('     STRUK BIAYA LISTRIK', 10, 16);
      doc.text('============================', 4, 22);
      doc.text(`Tanggal: ${tanggal}`, 4, 30);
      doc.text('============================', 4, 36);

      let y = 44;
      hasil.forEach(line => {
        const splitText = doc.splitTextToSize(line, 75);
        doc.text(splitText, 4, y);
        y += splitText.length * 6;
        doc.text('============================', 4, y);
        y += 6;
      });

      doc.text('Terima kasih telah menggunakan', 4, y + 8);
      doc.text('Kalkulator Biaya Listrik', 4, y + 14);

      doc.save('struk_biaya_listrik.pdf');
    }

    document.getElementById('btnPDF').addEventListener('click', exportPDF);