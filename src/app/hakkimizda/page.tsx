import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function Hakkimizda() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-6 md:p-12 lg:p-24">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-16 rounded-3xl shadow-xl border border-slate-200">
        <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold mb-8 hover:text-indigo-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Anasayfaya Dön
        </Link>
        
        <div className="flex items-center gap-4 mb-10 pb-10 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-900">Hakkımızda</h1>
            <p className="text-slate-500 mt-1">KapasiteMax Eğitim Teknolojileri</p>
          </div>
        </div>

        <div className="prose prose-slate prose-lg max-w-none">
          <p className="mb-4">
            Yeni nesil eğitim anlayışını, oyunlaştırma ve yapay zeka ile birleştirerek öğrencilerin sınava hazırlık süreçlerini daha keyifli ve verimli hale getirmeyi hedefliyoruz.
          </p>
          <h3 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Vizyonumuz</h3>
          <p className="mb-4">
            Türkiye'nin dört bir yanındaki öğrencilere eşit ve yüksek standartta eğitim araçları sunarak, onların YKS ve LGS gibi sınavlardaki başarılarını en üst düzeye çıkarmak.
          </p>
          <h3 className="text-2xl font-bold text-slate-900 mt-8 mb-4">Misyonumuz</h3>
          <p className="mb-4">
            Geleneksel ve sıkıcı test mantığından uzaklaşarak, Mete Han, Fatih Sultan Mehmet ve Kanuni Sultan Süleyman gibi ecdadımızın ilham verici hikayelerini eğitimle harmanlamak. Böylece öğrenciler sadece akademik değil, kültürel olarak da donanımlı bireyler olarak yetişirler.
          </p>
        </div>
      </div>
    </div>
  );
}
