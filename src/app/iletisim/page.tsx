import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";

export default function Iletisim() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-6 md:p-12 lg:p-24">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-16 rounded-3xl shadow-xl border border-slate-200">
        <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold mb-8 hover:text-indigo-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Anasayfaya Dön
        </Link>
        
        <h1 className="text-4xl font-black text-slate-900 mb-10">İletişim</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Bize Ulaşın</h3>
            <p className="text-slate-600 mb-8">
              Platformumuz hakkında sorularınız, önerileriniz veya destek talepleriniz için bize ulaşabilirsiniz.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600"><Mail className="w-5 h-5"/></div>
                <div>
                  <div className="text-sm text-slate-500 font-semibold">E-Posta</div>
                  <div className="font-bold text-slate-900">destek@kapasitemax.com.tr</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600"><Phone className="w-5 h-5"/></div>
                <div>
                  <div className="text-sm text-slate-500 font-semibold">Telefon</div>
                  <div className="font-bold text-slate-900">0 (850) 123 45 67</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600"><MapPin className="w-5 h-5"/></div>
                <div>
                  <div className="text-sm text-slate-500 font-semibold">Adres</div>
                  <div className="font-bold text-slate-900">Teknokent Bilişim Vadisi, İstanbul</div>
                </div>
              </div>
            </div>
          </div>
          
          <form className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <h4 className="font-bold text-slate-800 mb-4">Mesaj Gönderin</h4>
            <input type="text" placeholder="Adınız Soyadınız" className="w-full px-4 py-3 rounded-xl border border-slate-300 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
            <input type="email" placeholder="E-Posta Adresiniz" className="w-full px-4 py-3 rounded-xl border border-slate-300 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none" />
            <textarea placeholder="Mesajınız" rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-300 mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
            <button type="button" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors">Gönder</button>
          </form>
        </div>
      </div>
    </div>
  );
}
