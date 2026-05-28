import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function KVKK() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-6 md:p-12 lg:p-24">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-16 rounded-3xl shadow-xl border border-slate-200">
        <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold mb-8 hover:text-indigo-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Anasayfaya Dön
        </Link>
        
        <div className="flex items-center gap-4 mb-10 pb-10 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center">
            <FileText className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900">KVKK Aydınlatma Metni</h1>
            <p className="text-slate-500 mt-1">6698 Sayılı Kişisel Verilerin Korunması Kanunu</p>
          </div>
        </div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 space-y-6">
          <p>
            Veri Sorumlusu sıfatıyla KapasiteMax Eğitim Teknolojileri ("Şirket") olarak, kişisel verilerinizin güvenliği hususuna azami hassasiyet göstermekteyiz.
          </p>
          <h3 className="text-xl font-bold text-slate-900">Kişisel Verilerin İşlenme Amacı</h3>
          <p>Kişisel verileriniz, platform üzerinden eğitim hizmetlerinin sunulması, yarışma/lig altyapılarının işletilmesi, kullanıcı performans analizlerinin (YKS/LGS vb.) yapılması amaçlarıyla işlenmektedir.</p>
          
          <h3 className="text-xl font-bold text-slate-900">İşlenen Kişisel Veriler</h3>
          <p>Kimlik bilgileri (Ad, Soyad), İletişim Bilgileri (E-posta, Tel), İşlem Güvenliği (IP, Log Kayıtları) ve Eğitim verileri (okul, sınav puanları, deneme sonuçları).</p>
          
          <h3 className="text-xl font-bold text-slate-900">İlgili Kişinin Hakları</h3>
          <p>KVKK'nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, amacına uygun kullanılıp kullanılmadığını bilme, düzeltilmesini veya silinmesini talep etme hakkına sahipsiniz.</p>
        </div>
      </div>
    </div>
  );
}
