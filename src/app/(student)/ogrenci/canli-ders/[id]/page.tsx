"use client";

import { useState, useEffect, useRef } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Video, MicOff, MessageSquare, Hand, PhoneOff, Users, 
  ScreenShare, Award, Sparkles, Send, Volume2, HelpCircle 
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

// Define the presentation slides to keep in sync with the teacher
const LECTURE_SLIDES = [
  {
    id: "slide_1",
    title: "1. Anadolu Selçuklu Kuruluş (1077)",
    subtitle: "Kutalmışoğlu Süleyman Şah",
    content: "Anadolu Selçuklu Devleti, 1077 yılında Kutalmışoğlu Süleyman Şah tarafından İznik merkez olmak üzere kurulmuştur. I. Haçlı Seferi sonrasında başkent Konya'ya taşınmış ve devletin kalıcı merkezi olmuştur.",
    points: [
      "1077 - Süleyman Şah İznik'i fethederek devleti kurdu.",
      "Haçlı Seferleri nedeniyle başkent Konya'ya taşındı.",
      "Bizans ile yapılan mücadelelerde sınır güvenliği sağlandı."
    ]
  },
  {
    id: "slide_2",
    title: "2. Devlet Teşkilatı & Divan",
    subtitle: "Yönetim Organları",
    content: "Selçuklu yönetiminde eski Türk veraset sistemi (ülke hanedanın ortak malıdır) geçerlidir. Devlet işleri Divan-ı Saltanat (Büyük Divan) adı verilen mecliste görüşülüp karara bağlanırdı.",
    points: [
      "Naib-i Saltanat: Hükümdar olmadığında devlete vekalet eder.",
      "Divan-ı Pervane: Toprak (ikta) dağıtımından sorumludur.",
      "Atabeylik Sistemi: Şehzadeleri eğiten tecrübeli devlet adamları."
    ]
  },
  {
    id: "slide_3",
    title: "3. Sosyal Hayat & Kervansaraylar",
    subtitle: "Ticari ve Kültürel Atılım",
    content: "Ticareti geliştirmek için yollar üzerine Kervansaraylar (Örn: Alayhan) kurulmuştur. Sigorta sistemi uygulanarak tüccarların malları devlet güvencesine alınmıştır.",
    points: [
      "Kervansaraylar: İlk 3 gün ücretsiz konaklama, yemek ve bakım.",
      "Ahi Teşkilatı: Esnaflar arası dayanışma ve kalite kontrolü.",
      "Darüşşifalar: Vakıflar aracılığıyla ücretsiz sağlık hizmeti."
    ]
  },
  {
    id: "slide_4",
    title: "4. Köse Dağ Savaşı & Yıkılış (1243)",
    subtitle: "Moğol İstilası",
    content: "1243 yılında Moğol (İlhanlı) ordusu ile yapılan Köse Dağ Savaşı kaybedilmiştir. Bu savaştan sonra devlet Moğol tabiiyetine girmiş ve Anadolu'da İkinci Beylikler Dönemi başlamıştır.",
    points: [
      "1243 - Köse Dağ Savaşı Selçuklu mağlubiyetiyle sonuçlandı.",
      "Merkezi otorite zayıfladı, uçlarda beylikler bağımsızlaştı.",
      "Anadolu Türk siyasi birliği uzun bir süreliğine bozuldu."
    ]
  }
];

export default function StudentLiveClassPage({ params }: { params: { id: string } }) {
  const [handRaised, setHandRaised] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "qna">("chat");
  const [stream, setStream] = useState<any>(null);
  const [isLive, setIsLive] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [userProfile, setUserProfile] = useState<any>(null);
  
  // Real-time synchronization
  const [activeSlide, setActiveSlide] = useState(LECTURE_SLIDES[0]);
  const [highlightedQuestion, setHighlightedQuestion] = useState<any>(null);
  const [questionInput, setQuestionInput] = useState("");
  const [questionSent, setQuestionSent] = useState(false);
  const [peerConnected, setPeerConnected] = useState(false);
  
  const supabase = createClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    async function initClass() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setUserProfile(profile);

      // Find the active or most recent stream
      const { data: latestStream } = await supabase
        .from('live_streams')
        .select('*, profiles(full_name)')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestStream) {
        setStream(latestStream);
        setIsLive(latestStream.is_live);

        // Load existing messages
        const { data: existingMsgs } = await supabase
          .from('stream_messages')
          .select('*, profiles(full_name, role)')
          .eq('stream_id', latestStream.id)
          .order('created_at', { ascending: true });
        
        if (existingMsgs) setMessages(existingMsgs);
      }
    }
    initClass();

    return () => {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
    };
  }, [supabase]);

  // Realtime Subscriptions & WebRTC Signaling
  useEffect(() => {
    if (!stream) return;

    // Database updates for live status and message insertion
    const dbChannel = supabase.channel(`student_stream_db_${stream.id}`)
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'live_streams',
        filter: `id=eq.${stream.id}`
      }, (payload) => {
        setIsLive(payload.new.is_live);
        if (!payload.new.is_live) {
          setPeerConnected(false);
          setHighlightedQuestion(null);
        }
      })
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'stream_messages',
        filter: `stream_id=eq.${stream.id}`
      }, async (payload) => {
        const { data: profile } = await supabase.from('profiles').select('full_name, role').eq('id', payload.new.sender_id).single();
        setMessages(prev => [...prev, { ...payload.new, profiles: profile }]);
      })
      .subscribe();

    // Broadcast signaling and sync channels
    const broadcastChannel = supabase.channel(`broadcast_stream_${stream.id}`, {
      config: {
        broadcast: { self: false }
      }
    });

    broadcastChannel
      .on('broadcast', { event: 'stream_state' }, (payload) => {
        setIsLive(payload.payload.isLive);
        if (!payload.payload.isLive) {
          setPeerConnected(false);
          setHighlightedQuestion(null);
        }
      })
      .on('broadcast', { event: 'slide_change' }, (payload) => {
        const slide = LECTURE_SLIDES.find(s => s.id === payload.payload.slideId);
        if (slide) setActiveSlide(slide);
      })
      .on('broadcast', { event: 'highlight_question' }, (payload) => {
        setHighlightedQuestion(payload.payload.question);
      })
      .on('broadcast', { event: 'sync_classroom' }, (payload) => {
        const { slideId, highlightedQuestion: hq, isLive: liveStatus } = payload.payload;
        setIsLive(liveStatus);
        const slide = LECTURE_SLIDES.find(s => s.id === slideId);
        if (slide) setActiveSlide(slide);
        setHighlightedQuestion(hq);
      })
      // WebRTC offer signaling
      .on('broadcast', { event: 'webrtc_offer' }, async (payload) => {
        const { sdp, senderId, targetUserId } = payload.payload;
        if (targetUserId !== userProfile?.id) return;

        try {
          const pc = new RTCPeerConnection({
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' }
            ]
          });

          peerConnectionRef.current = pc;

          // Set remote offer
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));

          // Set media stream track hook
          pc.ontrack = (event) => {
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = event.streams[0];
              setPeerConnected(true);
            }
          };

          // ICE Candidates
          pc.onicecandidate = (event) => {
            if (event.candidate) {
              broadcastChannel.send({
                type: 'broadcast',
                event: 'ice_candidate',
                payload: {
                  candidate: event.candidate,
                  targetUserId: senderId,
                  senderId: userProfile?.id
                }
              });
            }
          };

          // Create answer
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          broadcastChannel.send({
            type: 'broadcast',
            event: 'webrtc_answer',
            payload: {
              sdp: answer,
              targetUserId: senderId,
              senderId: userProfile?.id
            }
          });

        } catch (e) {
          console.error("WebRTC Offer işlenirken hata oluştu:", e);
        }
      })
      .on('broadcast', { event: 'ice_candidate' }, async (payload) => {
        const { candidate, senderId, targetUserId } = payload.payload;
        if (targetUserId !== userProfile?.id) return;

        const pc = peerConnectionRef.current;
        if (pc) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (e) {
            console.error("ICE candidate eklenirken hata oluştu:", e);
          }
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED' && userProfile) {
          // Announce presence so teacher can offer peer connection
          broadcastChannel.send({
            type: 'broadcast',
            event: 'student_join',
            payload: {
              studentId: userProfile.id,
              studentName: userProfile.full_name
            }
          });
        }
      });

    channelRef.current = broadcastChannel;

    return () => {
      supabase.removeChannel(dbChannel);
      supabase.removeChannel(broadcastChannel);
    };
  }, [stream, userProfile, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !stream || !userProfile) return;

    const msg = newMessage;
    setNewMessage(""); // Optimistic clear

    await supabase.from('stream_messages').insert({
      stream_id: stream.id,
      sender_id: userProfile.id,
      message: msg
    });
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim() || !userProfile) return;

    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'ask_question',
        payload: {
          questionId: `q-${Date.now()}`,
          questionText: questionInput,
          studentName: userProfile.full_name,
          studentId: userProfile.id
        }
      });
      setQuestionInput("");
      setQuestionSent(true);
      setTimeout(() => setQuestionSent(false), 4000);
    }
  };

  return (
    <main className="flex flex-col h-screen overflow-hidden bg-[#020204] text-slate-100 font-sans">
      
      {/* Background visual elements */}
      <div className="absolute top-[-25%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[180px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-900/10 blur-[180px] pointer-events-none" />

      {/* TopHeader */}
      <div className="shrink-0 z-10">
        <TopHeader role="student" />
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-3 lg:p-6 gap-6 relative z-10">
        
        {/* Main Video & Whiteboard Area */}
        <div className="flex-1 flex flex-col relative rounded-3xl overflow-hidden bg-slate-950 border border-white/10 shadow-2xl">
          
          {/* Class Header Overlay */}
          <div className="absolute top-0 left-0 right-0 p-5 bg-gradient-to-b from-black/90 to-transparent z-20 flex justify-between items-start pointer-events-none">
            <div>
              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border shadow-xl flex items-center gap-1.5 w-fit ${
                isLive 
                ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse' 
                : 'bg-slate-900 text-slate-400 border-slate-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-red-500 animate-ping' : 'bg-slate-500'}`} />
                {isLive ? 'CANLI YAYINDA' : 'YAYIN BEKLENİYOR'}
              </span>
              <h1 className="text-md sm:text-xl font-black text-white mt-3 drop-shadow-lg tracking-tight">
                {stream?.title || 'Tarih: Anadolu Selçuklu Devleti Teşkilatı'}
              </h1>
              <span className="text-xs font-semibold text-slate-300 drop-shadow-md block mt-0.5">
                Öğretmen: {stream?.profiles?.full_name || 'Mustafa Kemal Öğretmen'}
              </span>
            </div>
            
            <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-white/15 pointer-events-auto">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">İnteraktif Sınıf</span>
            </div>
          </div>

          {/* WebRTC Video or Slide Presentation Display */}
          <div className="w-full h-full flex flex-col items-center justify-center bg-black relative">
            
            {/* Show real WebRTC camera stream if connected */}
            {isLive && peerConnected ? (
              <video 
                ref={remoteVideoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover rounded-3xl"
              />
            ) : (
              // Beautiful Fallback Presentation View
              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10 bg-[#07070b]">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/20 to-slate-950/20 pointer-events-none" />
                
                {isLive ? (
                  // Active Class Interactive Presentation Slide
                  <div className="w-full h-full flex flex-col justify-center items-center pb-16 pt-24 px-4 max-w-4xl mx-auto space-y-6 animate-fade-in">
                    
                    {/* Visual slide banner */}
                    <div className="w-full bg-slate-900/60 backdrop-blur-lg border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl relative">
                      <div className="absolute top-4 right-6 flex items-center gap-2 text-indigo-400">
                        <Volume2 className="w-4 h-4 animate-bounce" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Canlı Anlatım Sesi Açık</span>
                      </div>
                      
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
                        SLAYT GÖRÜNTÜSÜ
                      </span>
                      <h2 className="text-xl md:text-2xl font-black text-white mt-3 tracking-tight">
                        {activeSlide.title}
                      </h2>
                      <h3 className="text-xs font-semibold text-slate-400 mt-1">
                        {activeSlide.subtitle}
                      </h3>
                      <p className="text-xs md:text-sm text-slate-300 mt-4 leading-relaxed bg-black/40 p-4 rounded-2xl border border-white/5">
                        {activeSlide.content}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6">
                        {activeSlide.points.map((pt, i) => (
                          <div key={i} className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-xs text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                            <span>{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Audio wave simulator */}
                    <div className="flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 px-4 py-2.5 rounded-2xl">
                      <span className="text-[10px] font-bold text-indigo-300 mr-2">Öğretmen Sesi:</span>
                      <span className="w-1 h-3 bg-indigo-400 rounded animate-pulse" style={{ animationDelay: "100ms" }} />
                      <span className="w-1 h-6 bg-indigo-400 rounded animate-pulse" style={{ animationDelay: "300ms" }} />
                      <span className="w-1 h-4 bg-indigo-400 rounded animate-pulse" style={{ animationDelay: "200ms" }} />
                      <span className="w-1 h-7 bg-indigo-400 rounded animate-pulse" style={{ animationDelay: "400ms" }} />
                      <span className="w-1 h-2 bg-indigo-400 rounded animate-pulse" style={{ animationDelay: "0ms" }} />
                    </div>

                  </div>
                ) : (
                  // Waiting Screen
                  <div className="z-10 flex flex-col items-center text-center p-6 my-auto">
                    <div className="w-20 h-20 rounded-3xl bg-indigo-900/10 border border-indigo-500/30 flex items-center justify-center mb-6 animate-pulse">
                      <Video className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">Öğretmen Bekleniyor...</h2>
                    <p className="text-xs md:text-sm text-slate-400 max-w-sm mt-2 leading-relaxed">
                      Ders saati geldiğinde öğretmenimiz yayını buradan başlatacaktır. Lütfen sayfayı kapatmayınız.
                    </p>
                    <div className="mt-8 flex gap-2">
                      <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Glowing Question Overlay (If Teacher highlights a question) */}
            {highlightedQuestion && (
              <div className="absolute top-32 left-6 right-6 md:left-1/2 md:-translate-x-1/2 md:max-w-2xl bg-slate-900/90 backdrop-blur-xl border-2 border-amber-500/50 rounded-2xl p-5 shadow-[0_0_30px_rgba(245,158,11,0.3)] z-30 flex items-start gap-4 animate-bounce">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <span className="text-[9px] font-black tracking-widest text-amber-400 uppercase">ÖĞRETMEN BU SORUYU CEVAPLIYOR</span>
                  <p className="text-xs md:text-sm text-white font-extrabold mt-1 leading-relaxed">
                    "{highlightedQuestion.text}"
                  </p>
                  <span className="text-[10px] font-semibold text-slate-400 mt-1 block">Soran: {highlightedQuestion.studentName}</span>
                </div>
              </div>
            )}

          </div>

          {/* Student Floating Controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-950/80 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl shadow-2xl z-20">
            <button 
              onClick={() => setHandRaised(!handRaised)}
              className={`flex items-center gap-2 px-5 h-11 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                handRaised 
                ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] border border-amber-400/30' 
                : 'bg-slate-900 text-white hover:bg-slate-800 border border-white/5 hover:border-white/10'
              }`}
            >
              <Hand className={`w-4 h-4 ${handRaised ? 'animate-bounce' : ''}`} />
              <span>{handRaised ? 'Söz İstedin' : 'Söz İste'}</span>
            </button>
            
            <div className="w-px h-6 bg-white/10 mx-1" />
            
            <Link href="/ogrenci">
              <button className="flex items-center gap-2 px-5 h-11 rounded-xl text-xs font-black uppercase tracking-widest bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 transition-all">
                <PhoneOff className="w-4 h-4" />
                <span>Sınıftan Çık</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Right Sidebar: Chat & Interaction */}
        <div className="w-full lg:w-80 xl:w-96 bg-slate-950/70 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl flex flex-col shrink-0 overflow-hidden">
          
          {/* Tabs */}
          <div className="flex bg-slate-950 p-2 shrink-0 border-b border-white/5">
            <button 
              onClick={() => setActiveTab("chat")}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                activeTab === 'chat' 
                ? 'bg-slate-900 text-cyan-400 border border-white/5' 
                : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Canlı Sohbet
            </button>
            <button 
              onClick={() => setActiveTab("qna")}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                activeTab === 'qna' 
                ? 'bg-slate-900 text-amber-400 border border-white/5' 
                : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Soru - Cevap
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeTab === "chat" ? (
              <>
                <div className="text-center mb-4">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 bg-slate-900 px-3 py-1 rounded-lg border border-white/5">
                    {isLive ? 'SOHBET BAŞLADI' : 'HAZIRLIK ODASI'}
                  </span>
                </div>
                
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col gap-1 ${msg.sender_id === userProfile?.id ? 'items-end' : 'items-start'}`}>
                    <span className={`text-[10px] font-bold ${
                      (msg.profiles?.role === 'teacher' || msg.profiles?.role === 'ogretmen' || msg.profiles?.role === 'Öğretmen') ? 'text-cyan-400' : 
                      msg.profiles?.role === 'system' ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                      {msg.profiles?.full_name || 'Öğrenci'} {msg.sender_id === userProfile?.id && '(Sen)'}
                    </span>
                    <span className={`text-xs p-3 shadow-md leading-relaxed ${
                      msg.sender_id === userProfile?.id 
                      ? 'text-white bg-emerald-600 rounded-tl-2xl rounded-bl-2xl rounded-br-2xl border border-emerald-500/20 max-w-[85%]' 
                      : (msg.profiles?.role === 'teacher' || msg.profiles?.role === 'ogretmen' || msg.profiles?.role === 'Öğretmen')
                        ? 'text-slate-200 bg-cyan-950/60 border border-cyan-500/30 rounded-tr-2xl rounded-br-2xl rounded-bl-2xl max-w-[85%]'
                        : msg.profiles?.role === 'system'
                          ? 'text-slate-300 bg-slate-900 border border-white/5 rounded-2xl max-w-[85%]'
                          : 'text-slate-300 bg-slate-900 rounded-tr-2xl rounded-br-2xl rounded-bl-2xl border border-white/5 max-w-[85%]'
                    }`}>
                      {msg.message}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </>
            ) : (
              // Q&A Console
              <div className="flex flex-col justify-between h-full space-y-4">
                <div className="space-y-4">
                  <div className="text-center">
                    <span className="text-[9px] font-black uppercase tracking-widest text-amber-500 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-lg inline-block">
                      SORU SORMA KONSOLU
                    </span>
                  </div>
                  
                  <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    </div>
                    <h3 className="font-extrabold text-white text-sm">Öğretmene Soru Sor</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Ders esnasında aklına takılan yerleri buraya yazıp gönder. Öğretmenimiz sorunu canlı yayında ekrana yansıtarak sesli cevaplayacaktır.
                    </p>
                  </div>
                </div>

                {/* Form to submit questions */}
                <form onSubmit={handleAskQuestion} className="bg-slate-900 border border-white/5 p-3 rounded-2xl space-y-3 shrink-0">
                  <textarea
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="Örn: Haçlı Seferleri Konya'ya taşınmayı nasıl zorunlu kıldı?"
                    rows={3}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
                    maxLength={150}
                    disabled={!isLive}
                  />
                  
                  {questionSent && (
                    <span className="text-[10px] font-bold text-emerald-400 block text-center animate-pulse">
                      ✓ Sorunuz öğretmene başarıyla gönderildi!
                    </span>
                  )}
                  
                  <button
                    type="submit"
                    disabled={!isLive || !questionInput.trim()}
                    className="w-full h-10 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all border border-amber-500/30 flex items-center justify-center gap-2 disabled:opacity-30"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Soruyu Gönder</span>
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Gamification Reward Banner */}
          <div className="p-3.5 bg-gradient-to-r from-indigo-900/30 to-cyan-900/30 border-t border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                <Award className="w-4 h-4 text-amber-400 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-200 block uppercase tracking-wide">KATILIM ÖDÜLÜ</span>
                <span className="text-[9px] text-slate-400">Canlı Ders Özel Bonusu</span>
              </div>
            </div>
            <span className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              +50 XP KAZANILDI
            </span>
          </div>

          {/* Input Area */}
          {activeTab === "chat" && (
            <div className="p-4 bg-slate-950 border-t border-white/5 shrink-0">
              <form onSubmit={sendMessage} className="relative flex items-center gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={isLive ? "Sohbete yazın..." : "Yayın başladıktan sonra yazabilirsiniz..."}
                  className="flex-1 bg-slate-900 border border-white/5 rounded-2xl py-3 pl-4 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  disabled={!isLive}
                />
                <button 
                  type="submit"
                  disabled={!isLive || !newMessage.trim()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 disabled:opacity-30 transition-opacity"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </main>
  );
}
