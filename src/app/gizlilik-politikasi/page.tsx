import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function GizlilikPolitikasi() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-6 md:p-12 lg:p-24">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-16 rounded-3xl shadow-xl border border-slate-200">
        <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold mb-8 hover:text-indigo-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Anasayfaya Dön
        </Link>
        
        <div className="flex items-center gap-4 mb-10 pb-10 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900">Gizlilik Politikası</h1>
            <p className="text-slate-500 mt-1">Son Güncelleme: 20 Mayıs 2026</p>
          </div>
        </div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 space-y-6">
          <p>
            KapasiteMax Eğitim Teknolojileri olarak, kullanıcılarımızın gizliliğini korumayı en üst düzeyde önemsiyoruz. Bu sayfa, kişisel bilgilerinizin nasıl toplandığını ve kullanıldığını açıklar.
          </p>
          <h3 className="text-xl font-bold text-slate-900">1. Toplanan Bilgiler</h3>
          <p>Sisteme üye olurken sağladığınız ad, soyad, e-posta adresi, okul bilgisi ve eğitim durumu gibi bilgiler, yalnızca size daha iyi bir deneyim sunmak amacıyla toplanmaktadır.</p>
          
          <h3 className="text-xl font-bold text-slate-900">2. Bilgilerin Kullanımı</h3>
          <p>Toplanan kişisel verileriniz, yapay zeka analizlerinin daha doğru çalışması, seviyenize uygun lig ve soruların belirlenmesi için kullanılır. Verileriniz hiçbir şekilde üçüncü şahıslarla reklam veya pazarlama amacıyla paylaşılmaz.</p>
          
          <h3 className="text-xl font-bold text-slate-900">3. Veri Güvenliği</h3>
          <p>Sistemimizde alınan tüm veriler güncel şifreleme (SSL vb.) teknolojileri ile korunmaktadır.</p>
        </div>
      </div>
    </div>
  );
}
