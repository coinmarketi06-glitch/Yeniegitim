"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Video, Mic, MicOff, VideoOff, Settings, Users, MonitorUp, 
  ScreenShare, Power, MessageSquare, Sparkles, Award, 
  BookOpen, HelpCircle, CheckCircle, ChevronRight, HelpCircle as QuestionIcon
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";

// Define the presentation slides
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

export default function TeacherBroadcasterPage() {
  const [isLive, setIsLive] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [streamId, setStreamId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [userProfile, setUserProfile] = useState<any>(null);
  
  // Real-time states
  const [activeSlide, setActiveSlide] = useState(LECTURE_SLIDES[0]);
  const [viewerCount, setViewerCount] = useState(24);
  const [questions, setQuestions] = useState<any[]>([]);
  const [highlightedQuestion, setHighlightedQuestion] = useState<any>(null);

  const supabase = createClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  
  // WebRTC & Media stream references
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<{ [key: string]: RTCPeerConnection }>({});
  const channelRef = useRef<any>(null);

  useEffect(() => {
    async function initStream() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setUserProfile(profile);

      // Fetch or create stream for today
      let { data: stream } = await supabase
        .from('live_streams')
        .select('*')
        .eq('teacher_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!stream) {
        const { data: newStream, error } = await supabase
          .from('live_streams')
          .insert({ 
            teacher_id: user.id, 
            title: "Tarih - Anadolu Selçuklu Devleti Kültür ve Teşkilatı",
            is_live: false
          })
          .select()
          .single();
        if (newStream) stream = newStream;
      }

      if (stream) {
        setStreamId(stream.id);
        setIsLive(stream.is_live);

        // Load existing messages
        const { data: existingMsgs } = await supabase
          .from('stream_messages')
          .select('*, profiles(full_name, role)')
          .eq('stream_id', stream.id)
          .order('created_at', { ascending: true });
        
        if (existingMsgs) setMessages(existingMsgs);
      }
    }
    initStream();
    
    return () => {
      // Clean up media streams
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [supabase]);

  // Set up camera and media
  useEffect(() => {
    async function startCamera() {
      if (camOn || micOn) {
        try {
          if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(t => t.stop());
          }
          const mediaStream = await navigator.mediaDevices.getUserMedia({
            video: camOn ? { width: 640, height: 480, facingMode: "user" } : false,
            audio: micOn
          });
          localStreamRef.current = mediaStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = mediaStream;
          }
          
          // Update track replacements on active peer connections
          Object.values(peerConnectionsRef.current).forEach(pc => {
            const senders = pc.getSenders();
            mediaStream.getTracks().forEach(track => {
              const sender = senders.find(s => s.track?.kind === track.kind);
              if (sender) {
                sender.replaceTrack(track);
              } else {
                pc.addTrack(track, mediaStream);
              }
            });
          });
        } catch (err) {
          console.error("Kamera/Mikrofon başlatılamadı:", err);
        }
      } else {
        if (localStreamRef.current) {
          localStreamRef.current.getTracks().forEach(t => t.stop());
          localStreamRef.current = null;
        }
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = null;
        }
      }
    }
    startCamera();
  }, [camOn, micOn]);

  // Realtime Subscriptions & WebRTC Signaling
  useEffect(() => {
    if (!streamId) return;

    // Database changes
    const dbChannel = supabase.channel(`stream_db_${streamId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'stream_messages',
        filter: `stream_id=eq.${streamId}`
      }, async (payload) => {
        const { data: profile } = await supabase.from('profiles').select('full_name, role').eq('id', payload.new.sender_id).single();
        setMessages(prev => [...prev, { ...payload.new, profiles: profile }]);
      })
      .subscribe();

    // Broadcast signaling channel
    const broadcastChannel = supabase.channel(`broadcast_stream_${streamId}`, {
      config: {
        broadcast: { self: false }
      }
    });

    broadcastChannel
      .on('broadcast', { event: 'student_join' }, async (payload) => {
        const { studentId, studentName } = payload.payload;
        console.log(`Öğrenci katıldı: ${studentName} (${studentId})`);
        
        // Add a system announcement to messages
        setMessages(prev => [...prev, {
          id: `sys-${Date.now()}`,
          message: `${studentName} sınıfa katıldı. 👋`,
          profiles: { full_name: "Sistem", role: "system" }
        }]);

        // Send current slide state and highlighted question to the new student
        broadcastChannel.send({
          type: 'broadcast',
          event: 'sync_classroom',
          payload: {
            slideId: activeSlide.id,
            highlightedQuestion,
            isLive: isLive
          }
        });

        // Initialize WebRTC Offer to this student
        if (localStreamRef.current) {
          try {
            const pc = new RTCPeerConnection({
              iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
              ]
            });

            peerConnectionsRef.current[studentId] = pc;

            // Add local tracks
            localStreamRef.current.getTracks().forEach(track => {
              pc.addTrack(track, localStreamRef.current!);
            });

            // ICE Candidates
            pc.onicecandidate = (event) => {
              if (event.candidate) {
                broadcastChannel.send({
                  type: 'broadcast',
                  event: 'ice_candidate',
                  payload: {
                    candidate: event.candidate,
                    targetUserId: studentId,
                    senderId: userProfile?.id
                  }
                });
              }
            };

            // Create Offer
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            broadcastChannel.send({
              type: 'broadcast',
              event: 'webrtc_offer',
              payload: {
                sdp: offer,
                targetUserId: studentId,
                senderId: userProfile?.id
              }
            });
          } catch (e) {
            console.error("WebRTC bağlantısı kurulurken hata oluştu:", e);
          }
        }
      })
      .on('broadcast', { event: 'webrtc_answer' }, async (payload) => {
        const { sdp, senderId, targetUserId } = payload.payload;
        if (targetUserId !== userProfile?.id) return;
        
        const pc = peerConnectionsRef.current[senderId];
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        }
      })
      .on('broadcast', { event: 'ice_candidate' }, async (payload) => {
        const { candidate, senderId, targetUserId } = payload.payload;
        if (targetUserId !== userProfile?.id) return;

        const pc = peerConnectionsRef.current[senderId];
        if (pc) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      })
      .on('broadcast', { event: 'ask_question' }, (payload) => {
        const { questionId, questionText, studentName, studentId } = payload.payload;
        setQuestions(prev => {
          if (prev.some(q => q.id === questionId)) return prev;
          return [...prev, {
            id: questionId,
            studentId,
            studentName,
            text: questionText,
            isAnswered: false
          }];
        });
      })
      .subscribe();

    channelRef.current = broadcastChannel;

    // Simulate viewers count fluctuation
    const interval = setInterval(() => {
      setViewerCount(prev => {
        const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
        return Math.max(15, Math.min(48, prev + change));
      });
    }, 15000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(dbChannel);
      supabase.removeChannel(broadcastChannel);
    };
  }, [streamId, activeSlide, highlightedQuestion, isLive, userProfile, supabase]);

  // Sync active slide changes
  const handleSelectSlide = (slide: typeof LECTURE_SLIDES[0]) => {
    setActiveSlide(slide);
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'slide_change',
        payload: { slideId: slide.id }
      });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleLive = async () => {
    if (!streamId) return;
    const newStatus = !isLive;
    setIsLive(newStatus);
    
    // Update live status in db
    await supabase
      .from('live_streams')
      .update({ 
        is_live: newStatus,
        started_at: newStatus ? new Date().toISOString() : null,
        ended_at: !newStatus ? new Date().toISOString() : null
      })
      .eq('id', streamId);

    // Notify all students
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'stream_state',
        payload: { isLive: newStatus }
      });
    }

    if (newStatus) {
      // Simulate some student greetings in chat
      setTimeout(() => {
        addMockMessage("Alperen Yıldız", "Hocam iyi yayınlar, sesiniz mükemmel geliyor! 🎯");
      }, 3000);
      setTimeout(() => {
        addMockMessage("Zeynep Demir", "Selamlar hocam, bu ünite LGS sınavında kesin çıkar mı? 🤔");
      }, 7000);
      setTimeout(() => {
        addMockMessage("Mert Kaya", "Anadolu Selçukluları en sevdiğim konu, heyecanla bekliyoruz.");
      }, 12000);
    }
  };

  const addMockMessage = (name: string, text: string) => {
    setMessages(prev => [...prev, {
      id: `mock-${Date.now()}-${Math.random()}`,
      message: text,
      profiles: { full_name: name, role: "student" },
      created_at: new Date().toISOString()
    }]);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !streamId || !userProfile) return;

    const msg = newMessage;
    setNewMessage("");

    await supabase.from('stream_messages').insert({
      stream_id: streamId,
      sender_id: userProfile.id,
      message: msg
    });
  };

  // Broadcast highlighted question to students
  const handleHighlightQuestion = (question: any) => {
    const nextHighlight = highlightedQuestion?.id === question.id ? null : question;
    setHighlightedQuestion(nextHighlight);
    
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'highlight_question',
        payload: { question: nextHighlight }
      });
    }
  };

  const handleMarkAsAnswered = (questionId: string) => {
    setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, isAnswered: true } : q));
    if (highlightedQuestion?.id === questionId) {
      setHighlightedQuestion(null);
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'highlight_question',
          payload: { question: null }
        });
      }
    }
  };

  return (
    <div className="flex-1 h-screen max-h-screen overflow-hidden flex flex-col bg-[#050508] text-slate-100 font-sans">
      
      {/* Background radial overlays */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-900/10 blur-[150px] pointer-events-none" />

      {/* Top Header */}
      <div className="h-16 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <div className="relative flex items-center">
            <span className={`absolute inline-flex h-3 w-3 rounded-full ${isLive ? 'bg-red-500 animate-ping opacity-75' : 'bg-slate-600'}`} />
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isLive ? 'bg-red-500' : 'bg-slate-600'}`} />
          </div>
          <h1 className="font-bold text-white text-md sm:text-lg tracking-wide flex items-center gap-2">
            <span>{isLive ? "YAYINDA:" : "YAYIN DIŞI -"}</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 font-extrabold">
              Tarih - Anadolu Selçuklu Devleti
            </span>
          </h1>
          {isLive && (
            <span className="bg-red-500/15 text-red-400 text-[10px] font-black tracking-widest px-2 py-0.5 rounded border border-red-500/30 animate-pulse uppercase">
              KAYIT EDİLİYOR
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5 text-slate-300">
            <Users className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold">{viewerCount} Öğrenci Derste</span>
          </div>
          <Button 
            onClick={toggleLive}
            className={`h-10 px-5 text-xs font-extrabold uppercase tracking-widest transition-all rounded-xl ${
              isLive 
              ? 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white shadow-[0_0_20px_rgba(220,38,38,0.3)] border border-red-500/30' 
              : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
            }`}
          >
            {isLive ? 'Yayını Kapat' : 'Yayını Başlat'}
          </Button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* Left Area - Stream View & Interactive whiteboard */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 flex flex-col">
          
          {/* Top segment: Camera Feed & Slide Display */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
            
            {/* Webcam Window */}
            <div className="xl:col-span-2 aspect-video xl:aspect-auto xl:h-[320px] rounded-3xl overflow-hidden bg-slate-950 border border-white/10 shadow-2xl relative group">
              
              {/* WebRTC Video Display */}
              <video 
                ref={localVideoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover rounded-3xl"
              />
              
              {/* Overlay display when video is simulator */}
              {(!camOn || !localStreamRef.current) && (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center mb-3">
                    <VideoOff className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="font-bold text-slate-200 text-sm">Kamera Kapalı</h3>
                  <p className="text-xs text-slate-500 max-w-[200px] mt-1">
                    Öğrenciler sadece sesinizi ve slaytı görecekler.
                  </p>
                </div>
              )}

              {/* Status Tags */}
              <div className="absolute top-4 left-4 flex gap-2 pointer-events-none">
                <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[10px] font-black tracking-wider text-white uppercase flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${camOn ? 'bg-emerald-500' : 'bg-red-500 animate-ping'}`} />
                  KAMERA
                </span>
                <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[10px] font-black tracking-wider text-white uppercase flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${micOn ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  MİKROFON
                </span>
              </div>

              {/* Mic/Camera Toggles on Hover */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-950/80 backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl opacity-90 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => setMicOn(!micOn)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    micOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                  title={micOn ? "Sustur" : "Sesi Aç"}
                >
                  {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setCamOn(!camOn)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    camOn ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                  title={camOn ? "Kamerayı Kapat" : "Kamerayı Aç"}
                >
                  {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>
              </div>

            </div>

            {/* Current Active Slide Preview */}
            <div className="xl:col-span-3 h-[320px] rounded-3xl bg-slate-900/60 backdrop-blur-md border border-white/10 p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/15 border border-indigo-500/35 px-2.5 py-1 rounded-lg">
                  AKTİF ANLATIM SLAYTI
                </span>
                
                <h2 className="text-xl font-black text-white mt-4 tracking-tight">{activeSlide.title}</h2>
                <h3 className="text-xs font-semibold text-slate-400 mt-1">{activeSlide.subtitle}</h3>
                
                <p className="text-xs text-slate-300 mt-4 leading-relaxed bg-white/5 p-3.5 rounded-2xl border border-white/5">
                  {activeSlide.content}
                </p>
              </div>

              {/* Bullet Points */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-4">
                {activeSlide.points.map((pt, i) => (
                  <div key={i} className="bg-slate-950/40 p-2 rounded-xl border border-white/5 text-[10px] text-slate-300 flex items-start gap-1">
                    <ChevronRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

            </div>

          </div>

          {/* Bottom segment: Slide Selector & Interactive Control Area */}
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h3 className="font-extrabold text-white text-sm tracking-wide">DERS SUNUM PLANI (SLAYT SEÇİMİ)</h3>
              </div>
              <span className="text-[10px] font-medium text-slate-400">Tıklayarak öğrenci ekranını anında güncelleyin.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {LECTURE_SLIDES.map((slide) => {
                const isActive = slide.id === activeSlide.id;
                return (
                  <button
                    key={slide.id}
                    onClick={() => handleSelectSlide(slide)}
                    className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between h-28 relative group overflow-hidden ${
                      isActive 
                      ? 'bg-gradient-to-br from-indigo-900/30 to-slate-900 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                      : 'bg-slate-950/30 border-white/5 hover:border-white/15'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute top-2 right-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse inline-block" />
                      </div>
                    )}
                    <div>
                      <h4 className={`text-xs font-black tracking-wide ${isActive ? 'text-indigo-300' : 'text-slate-300'}`}>
                        {slide.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                        {slide.subtitle}
                      </p>
                    </div>
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      Yayına Ver <ChevronRight className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Active Highlighted Question Box (Teacher View) */}
          {highlightedQuestion && (
            <div className="bg-gradient-to-r from-amber-900/20 to-indigo-900/20 border border-amber-500/30 rounded-3xl p-6 shadow-2xl flex items-center justify-between relative overflow-hidden animate-pulse">
              <div className="absolute -top-6 -right-6 w-20 h-20 bg-amber-500/10 rounded-full blur-xl" />
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <QuestionIcon className="w-6 h-6 text-amber-400 animate-bounce" />
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-amber-400">
                    ŞU ANDA YAYINDA YANSITILAN SORU
                  </span>
                  <h4 className="font-extrabold text-white text-sm mt-1">{highlightedQuestion.text}</h4>
                  <span className="text-xs font-semibold text-slate-400 mt-0.5 block">Soran: {highlightedQuestion.studentName}</span>
                </div>
              </div>
              <button 
                onClick={() => handleMarkAsAnswered(highlightedQuestion.id)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-widest px-4 py-2.5 rounded-xl border border-emerald-500/30 transition-colors shadow-lg"
              >
                Cevaplandı Olarak İşaretle
              </button>
            </div>
          )}

        </div>

        {/* Right Sidebar - Chat & Question Moderation */}
        <div className="w-80 md:w-96 border-l border-white/5 bg-slate-950/70 backdrop-blur-md flex flex-col shrink-0">
          
          {/* Sidebar Tabs */}
          <div className="flex bg-slate-950 p-2 border-b border-white/5">
            <button className="flex-1 py-2 text-xs font-black uppercase tracking-widest text-cyan-400 border-b-2 border-cyan-500 flex items-center justify-center gap-2">
              <MessageSquare className="w-4 h-4" /> Sohbet & Moderasyon
            </button>
          </div>

          {/* Combined Panel: Q&A (Top) and Chat Messages (Bottom) */}
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Top section: Questions awaiting approval */}
            <div className="h-[250px] border-b border-white/5 flex flex-col overflow-hidden bg-slate-950/30">
              <div className="p-3 bg-slate-950 shrink-0 flex items-center justify-between border-b border-white/5">
                <span className="text-[10px] font-black text-slate-400 tracking-wider flex items-center gap-1.5">
                  <QuestionIcon className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> ÖĞRENCİ SORULARI ({questions.filter(q => !q.isAnswered).length})
                </span>
                <span className="text-[9px] font-medium text-slate-500">Öğrencilerin soruları buraya düşer.</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {questions.filter(q => !q.isAnswered).length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <HelpCircle className="w-8 h-8 text-slate-700 mb-2" />
                    <span className="text-xs text-slate-500">Henüz soru sorulmadı.</span>
                  </div>
                ) : (
                  questions.filter(q => !q.isAnswered).map(q => (
                    <div key={q.id} className="bg-slate-900 border border-white/5 p-3 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-indigo-400">{q.studentName}</span>
                        <span className="text-[9px] text-slate-500 font-semibold">Yeni Soru</span>
                      </div>
                      <p className="text-xs text-slate-300 bg-black/30 p-2 rounded-xl border border-white/5 leading-relaxed">{q.text}</p>
                      
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleHighlightQuestion(q)}
                          className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${
                            highlightedQuestion?.id === q.id 
                            ? 'bg-amber-600 text-white border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                            : 'bg-slate-800 text-slate-300 border-white/5 hover:bg-slate-700'
                          }`}
                        >
                          {highlightedQuestion?.id === q.id ? 'Yayından Kaldır' : 'Ekrana Yansıt'}
                        </button>
                        <button
                          onClick={() => handleMarkAsAnswered(q.id)}
                          className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-emerald-500/30 transition-colors"
                        >
                          Cevaplandı
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bottom section: Realtime Live Chat */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/20">
              <div className="p-3 bg-slate-950 shrink-0 border-b border-white/5">
                <span className="text-[10px] font-black text-slate-400 tracking-wider">CANLI DERS CHAT AKIŞI</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-indigo-400">Canlı Ders Robotu (Sistem)</span>
                  <span className="text-xs text-slate-400 bg-slate-900 border border-white/5 p-3 rounded-2xl max-w-[85%] leading-relaxed">
                    {isLive 
                      ? 'Yayın başladı. Öğrencilerle canlı etkileşim kurabilirsiniz.' 
                      : 'Ders stüdyosu aktif. Kameranızı test edin ve yayını başlatmak için hazır olduğunuzda sağ üstteki butona basın.'}
                  </span>
                </div>
                
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col gap-1.5 ${msg.sender_id === userProfile?.id ? 'items-end' : 'items-start'}`}>
                    <span className={`text-[10px] font-bold ${
                      (msg.profiles?.role === 'teacher' || msg.profiles?.role === 'ogretmen' || msg.profiles?.role === 'Öğretmen') ? 'text-indigo-400' : 
                      msg.profiles?.role === 'system' ? 'text-slate-400' : 'text-slate-400'
                    }`}>
                      {msg.profiles?.full_name || 'Öğrenci'} {msg.sender_id === userProfile?.id && '(Sen)'}
                    </span>
                    <span className={`text-xs p-3 shadow-md leading-relaxed ${
                      msg.sender_id === userProfile?.id 
                      ? 'text-white bg-indigo-600 rounded-tl-2xl rounded-bl-2xl rounded-br-2xl border border-indigo-500/20 max-w-[85%]' 
                      : msg.profiles?.role === 'system'
                        ? 'text-slate-400 bg-slate-900 border border-white/5 rounded-2xl max-w-[85%]'
                        : 'text-slate-300 bg-slate-900 rounded-tr-2xl rounded-br-2xl rounded-bl-2xl border border-white/5 max-w-[85%]'
                    }`}>
                      {msg.message}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-white/5 bg-slate-950 shrink-0">
                <form onSubmit={sendMessage} className="relative flex items-center gap-2">
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={isLive ? "Öğrencilere mesaj gönder..." : "Yayın başladığında yazabilirsiniz..."} 
                    className="flex-1 bg-slate-900 border border-white/5 rounded-2xl py-3 pl-4 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    disabled={!isLive}
                  />
                  <button 
                    type="submit"
                    disabled={!isLive || !newMessage.trim()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 disabled:opacity-30 transition-opacity"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </form>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
