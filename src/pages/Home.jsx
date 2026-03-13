import { useState, useEffect } from 'react';
import { addDataToSheet, testConnection } from '../utils/googleSheets';

const Home = () => {
  // State untuk form input
  const [formData, setFormData] = useState({
    namaBarang: '',
    hargaSatuan: '',
    quantity: '',
    status: ''
  });

  const [loading, setLoading] = useState(false);
  const [loadingTest, setLoadingTest] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [connectionStatus, setConnectionStatus] = useState({ connected: false, message: '' });

  // Test koneksi ke Apps Script pas pertama load
  useEffect(() => {
    const checkConnection = async () => {
      setLoadingTest(true);
      const result = await testConnection();

      if (result.success) {
        setConnectionStatus({
          connected: true,
          message: '✅ Terhubung ke Google Sheets'
        });
      } else {
        setConnectionStatus({
          connected: false,
          message: '❌ Gagal terhubung: ' + result.error
        });
      }
      setLoadingTest(false);
    };

    checkConnection();
  }, []);

  // Hitung total harga otomatis
  const totalHarga = formData.hargaSatuan && formData.quantity
    ? parseInt(formData.hargaSatuan) * parseInt(formData.quantity)
    : 0;

  // Format angka ke Rupiah
  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(angka);
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi koneksi dulu
    if (!connectionStatus.connected) {
      setMessage({
        text: 'Tidak terhubung ke Google Sheets. Coba refresh halaman.',
        type: 'error'
      });
      return;
    }

    setLoading(true);
    setMessage({ text: '', type: '' });

    if (!formData.namaBarang.trim()) {
      setMessage({ text: 'Nama barang harus diisi!', type: 'error' });
      setLoading(false);
      return;
    }

    if (!formData.hargaSatuan || parseInt(formData.hargaSatuan) <= 0) {
      setMessage({ text: 'Harga satuan harus diisi dengan angka positif!', type: 'error' });
      setLoading(false);
      return;
    }

    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      setMessage({ text: 'Quantity harus diisi dengan angka positif!', type: 'error' });
      setLoading(false);
      return;
    }

    // Di handleSubmit, pastiin data dikirim dengan bener
    const result = await addDataToSheet({
      namaBarang: formData.namaBarang,
      hargaSatuan: parseInt(formData.hargaSatuan),
      quantity: parseInt(formData.quantity),
      totalHarga: totalHarga,
      status: formData.status
    });

    if (result.success) {
      setMessage({
        text: '✅ Data berhasil disimpan ke Google Sheets!',
        type: 'success'
      });

      // Reset form
      setFormData({
        namaBarang: '',
        hargaSatuan: '',
        quantity: '',
        status: 'Belum Lunas'
      });

      // window.open(`https://docs.google.com/spreadsheets/d/${import.meta.env.VITE_GOOGLE_SHEET_ID}`, '_blank');
    } else {
      setMessage({
        text: `❌ Gagal: ${result.error}`,
        type: 'error'
      });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
           

            {loadingTest ? (
              <div className="flex items-center text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500 mr-2"></div>
                <span>Mengecek koneksi...</span>
              </div>
            ) : (
              <div className={`text-sm font-medium px-3 py-1 rounded-full ${connectionStatus.connected
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
                }`}>
                {connectionStatus.message}
              </div>
            )}
          </div>

          <p className="text-gray-600 mt-2">
            Try input barang dan otomatis masuk ke Google Sheets
          </p>
        </div>

        <div className="">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Barang <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="namaBarang"
                  value={formData.namaBarang}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="Contoh: Laptop Gaming"
                  disabled={loading}
                />
                <i className="ri-shopping-bag-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Harga Satuan (Rp) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="hargaSatuan"
                  value={formData.hargaSatuan}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="190000"
                  min="1"
                  disabled={loading}
                />
                <i className="ri-money-dollar-circle-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="2"
                  min="1"
                  disabled={loading}
                />
                <i className="ri-number-1 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status Pembayaran
              </label>
              <div className="relative">
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition appearance-none bg-white"
                  disabled={loading}
                >
                  <option value="">--pilih--</option>
                  <option value="Belum Lunas">🔴 Belum Lunas</option>
                  <option value="Lunas">🟢 Lunas</option>
                </select>
                <i className="ri-checkbox-circle-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <i className="ri-arrow-down-s-line absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Total Harga
              </label>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-600">
                    {formatRupiah(totalHarga)}
                  </div>
                  {formData.hargaSatuan && formData.quantity && (
                    <p className="text-sm text-blue-500 mt-1">
                      {parseInt(formData.hargaSatuan).toLocaleString('id-ID')} × {formData.quantity}
                    </p>
                  )}
                </div>
                {!formData.hargaSatuan || !formData.quantity ? (
                  <p className="text-sm text-blue-400 italic">
                    Masukkan harga & quantity
                  </p>
                ) : null}
              </div>
            </div>

            {message.text && (
              <div className={`mb-4 p-4 rounded-lg flex items-start ${message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                <i className={`mr-2 text-lg ${message.type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'
                  }`}></i>
                <span>{message.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !connectionStatus.connected || loadingTest}
              className={`w-full py-4 px-4 rounded-xl text-white font-medium transition flex items-center justify-center gap-2 ${loading || !connectionStatus.connected || loadingTest
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
                }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <i className="ri-save-3-line text-lg"></i>
                  <span>Simpan</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-start gap-3">
            <i className="ri-information-line text-blue-500 text-xl mt-0.5"></i>
            <div>
              <a
                href={`https://docs.google.com/spreadsheets/d/${import.meta.env.VITE_GOOGLE_SHEET_ID}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mt-3"
              >
                <i className="ri-external-link-line"></i>
                <span>Buka Google Sheets</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;