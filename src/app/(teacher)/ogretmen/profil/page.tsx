"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  User, Award, Link as LinkIcon, Camera, Plus, X, Globe, 
  Save, Loader2, CheckCircle2, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { verifyFileSignature } from "@/utils/sanitize";

// Custom Youtube SVG component since Youtube is missing or has a naming mismatch in this project's version of lucide-react
const Youtube = ({ className, ...props }: React.ComponentProps<"svg">) => (
  <svg
    xmlns="http://www.w3.org/2005/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
  </svg>
);

// Custom Twitter SVG component since Twitter is missing or has a naming mismatch in this project's version of lucide-react
const Twitter = ({ className, ...props }: React.ComponentProps<"svg">) => (
  <svg
    xmlns="http://www.w3.org/2005/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" fill="none" />
  </svg>
);

export default function TeacherProfilePage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile data states
  const [fullName, setFullName] = useState("");
  const [subject, setSubject] = useState("");
  const [bio, setBio] = useState("");
  const [experience, setExperience] = useState("");
  
  // Expertise list
  const [expertise, setExpertise] = useState<string[]>(["Trigonometri", "Fonksiyonlar", "AYT Matematik"]);
  const [newExpertiseTag, setNewExpertiseTag] = useState("");

  // Social Links
  const [socialLinks, setSocialLinks] = useState({
    youtube: "",
    twitter: ""
  });

  // Simulated Profile Photo
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setFullName(profile.full_name || "");
          setSubject(profile.subject || "Matematik");
          setBio(profile.bio || "");
          
          // Simulated or parsed experience/expertise if available
          if (profile.experience) setExperience(profile.experience);
          if (profile.expertise_tags) {
            setExpertise(Array.isArray(profile.expertise_tags) ? profile.expertise_tags : JSON.parse(profile.expertise_tags));
          }
          if (profile.social_links) {
            const parsed = typeof profile.social_links === 'string' ? JSON.parse(profile.social_links) : profile.social_links;
            setSocialLinks(prev => ({ ...prev, ...parsed }));
          }
          if (profile.avatar_url) setProfilePhoto(profile.avatar_url);
        }
      } catch (err) {
        console.error("Error loading profile details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleAddExpertise = () => {
    if (newExpertiseTag.trim() && !expertise.includes(newExpertiseTag.trim())) {
      setExpertise([...expertise, newExpertiseTag.trim()]);
      setNewExpertiseTag("");
    }
  };

  const handleRemoveExpertise = (tagToRemove: string) => {
    setExpertise(expertise.filter(t => t !== tagToRemove));
  };

  const handlePhotoUploadSimulate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Güvenlik Kontrolü: Yalnızca güvenli raster görsel formatlarına izin verilir (SVG, HTML vb. engellenir)
      const allowedExtensions = ["jpg", "jpeg", "png", "webp", "gif"];
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
      const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

      if (
        !allowedExtensions.includes(fileExtension) ||
        !allowedMimeTypes.includes(file.type) ||
        file.type.includes("svg") ||
        fileExtension === "svg"
      ) {
        alert("Geçersiz dosya formatı. Sadece JPG, JPEG, PNG, WEBP ve GIF formatındaki görseller yüklenebilir (SVG kabul edilmez).");
        return;
      }

      // Güvenlik Kontrolü 2: Magic Bytes (Dosya İmzası) Doğrulaması
      const isSignatureValid = await verifyFileSignature(file);
      if (!isSignatureValid) {
        alert("Güvenlik Engeli: Dosya içeriği (magic bytes) geçerli bir görsel formatı ile eşleşmiyor!");
        return;
      }

      setUploadingPhoto(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setTimeout(() => {
          setProfilePhoto(reader.result as string);
          setUploadingPhoto(false);
        }, 1200);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setMessage(null);
    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Giriş yapılmış bir kullanıcı bulunamadı.");

      // Robust database save with fallback for missing columns
      let updatePayload: any = {
        full_name: fullName,
        subject: subject,
        bio: bio,
        avatar_url: profilePhoto
      };

      // Try fully updating the columns
      let { error } = await supabase
        .from('profiles')
        .update({
          ...updatePayload,
          experience: experience,
          expertise_tags: expertise,
          social_links: socialLinks
        })
        .eq('id', user.id);

      // Graceful fallback if custom metadata columns do not exist yet
      if (error && error.code === '42703') {
        console.log("Column missing, saving basic profile information...");
        const fallback = await supabase
          .from('profiles')
          .update(updatePayload)
          .eq('id', user.id);
        error = fallback.error;
      }

      if (error) throw error;

      setMessage({ type: "success", text: "Profil bilgileriniz başarıyla güncellendi!" });
      setTimeout(() => setMessage(null), 4000);

    } catch (err: any) {
      console.error("Save profile error:", err);
      setMessage({ type: "error", text: err.message || "Profil kaydedilirken hata oluştu." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Profil bilgileri yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Profilimi Düzenle</h1>
            <p className="text-xs text-slate-400 mt-1">Öğrencilerin ve velilerin göreceği profil bilgilerinizi düzenleyin.</p>
          </div>
          <Button 
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-5 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
            onClick={handleSaveProfile}
            disabled={saving}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </header>

        {/* Global Alert */}
        {message && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs lg:text-sm animate-in fade-in duration-300 ${
            message.type === "success" 
              ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-400" 
              : "bg-red-950/30 border-red-500/30 text-red-400"
          }`}>
            {message.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Column: Avatar & Quick info */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-lg relative min-h-[300px]">
            <div className="relative group cursor-pointer mb-4">
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-slate-800 bg-slate-950 flex items-center justify-center shadow-2xl relative">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Profil" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-slate-700" />
                )}
                {uploadingPhoto && (
                  <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                  </div>
                )}
              </div>
              <label className="absolute bottom-1 right-1 bg-cyan-600 hover:bg-cyan-700 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg cursor-pointer transition-colors border-2 border-slate-900">
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUploadSimulate} />
              </label>
            </div>

            <h2 className="text-base font-bold text-white mt-2">{fullName || "Öğretmen"}</h2>
            <span className="text-xs text-cyan-400 font-bold bg-cyan-950/40 border border-cyan-900/40 px-3 py-0.5 rounded-full mt-1.5">
              {subject || "Branş Seçilmedi"}
            </span>

            <div className="w-full border-t border-slate-850 mt-6 pt-5 text-left flex flex-col gap-2.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">İstatistiklerim</div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Aktif Kurs:</span>
                <span className="font-bold text-slate-200">6 Adet</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Öğrenci Kadrosu:</span>
                <span className="font-bold text-slate-200">148 Kişi</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Memnuniyet:</span>
                <span className="font-bold text-emerald-400">4.9 / 5</span>
              </div>
            </div>
          </div>

          {/* Right Columns: Main Fields */}
          <div className="md:col-span-2 flex flex-col gap-6">
            
            {/* Personal details info */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-5">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" /> Kişisel Bilgiler
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Ad Soyad</label>
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adınız ve Soyadınız"
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500 w-full"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Branş / Alan</label>
                  <input 
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Örn: AYT/TYT Matematik"
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500 w-full"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-400">Deneyim & Kariyer</label>
                  <input 
                    type="text" 
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Örn: 8 Yıl - Boğaziçi Mezunu, Fetih VIP Eğitmeni"
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500 w-full"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-400">Biyografi</label>
                  <textarea 
                    rows={4} 
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Öğrencileriniz için kariyerinizi, hedeflerinizi ve ders anlatım tarzınızı anlatan kısa bir yazı yazın..."
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-cyan-500 w-full resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Expertise tag builder */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-400" /> Uzmanlık Alanları
              </h3>
              
              <div className="flex flex-wrap gap-2 mb-2">
                {expertise.map((tag) => (
                  <span key={tag} className="flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-3 py-1 rounded-full text-xs text-slate-300 font-semibold transition-all hover:border-slate-700">
                    {tag}
                    <button type="button" onClick={() => handleRemoveExpertise(tag)} className="text-slate-500 hover:text-red-400">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {expertise.length === 0 && (
                  <span className="text-xs text-slate-500">Henüz uzmanlık alanı eklemediniz.</span>
                )}
              </div>

              <div className="flex gap-2 max-w-sm">
                <input 
                  type="text" 
                  value={newExpertiseTag}
                  onChange={(e) => setNewExpertiseTag(e.target.value)}
                  placeholder="Uzmanlık alanı yazın (Örn: Integral)"
                  className="bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 flex-1"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddExpertise(); } }}
                />
                <Button 
                  type="button" 
                  onClick={handleAddExpertise}
                  className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Ekle
                </Button>
              </div>
            </div>

            {/* Social media connections */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-purple-400" /> Sosyal Medya Bağlantıları
              </h3>

              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-red-950/40 border border-red-900/40 flex items-center justify-center shrink-0">
                    <Youtube className="w-4 h-4 text-red-400" />
                  </div>
                  <input 
                    type="url" 
                    value={socialLinks.youtube}
                    onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                    placeholder="YouTube Kanal Linki"
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 flex-1"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center shrink-0">
                    <Twitter className="w-4 h-4 text-white" />
                  </div>
                  <input 
                    type="url" 
                    value={socialLinks.twitter}
                    onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                    placeholder="Twitter / X Profil Linki"
                    className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 flex-1"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}
