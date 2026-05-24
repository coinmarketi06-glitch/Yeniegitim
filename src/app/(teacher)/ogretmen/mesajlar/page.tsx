"use client";

import { useState } from "react";
import { 
  Search, Send, MoreVertical, Phone, Video, 
  Paperclip, Target, User, Circle
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

const mockContacts = [
  { id: "1", name: "Ali Yılmaz'ın Velisi", role: "Veli", lastMessage: "Hocam merhaba, Ali'nin son sınav...", time: "10:42", unread: 2, online: true },
  { id: "2", name: "Caner Yıldız", role: "Öğrenci", lastMessage: "Ödevi sisteme yükledim, teşekkürler.", time: "Dün", unread: 0, online: false },
  { id: "3", name: "9-A Sınıf Grubu", role: "Grup", lastMessage: "Merve P: Yarınki quiz iptal mi?", time: "Dün", unread: 0, online: true },
  { id: "4", name: "Ayşe Kılıç'ın Velisi", role: "Veli", lastMessage: "Geri dönüşünüz için teşekkür ederim.", time: "Pzt", unread: 0, online: false },
];

const mockChat = [
  { id: "m1", sender: "other", text: "Hocam merhaba, Ali'nin son sınav notu sisteme girilmemiş sanırım. Bir sorun mu var acaba?", time: "10:35" },
  { id: "m2", sender: "me", text: "Merhaba Ahmet Bey. Notları henüz sisteme işlemedim, akşam saatlerinde hepsi yansımış olacak.", time: "10:40" },
  { id: "m3", sender: "other", text: "Tamamdır hocam, kolay gelsin. Akşam kontrol edeceğim.", time: "10:42" },
];

export default function MessagesPage() {
  const [activeContact, setActiveContact] = useState(mockContacts[0]);
  const [message, setMessage] = useState("");

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-950 min-h-screen flex flex-col">
      <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col gap-4">
        
        {/* Header */}
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Mesajlar</h1>
            <p className="text-sm text-slate-400">Veli ve öğrencilerle olan birebir veya grup sohbetleriniz.</p>
          </div>
        </div>

        {/* Chat Layout */}
        <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden flex shadow-2xl h-[calc(100vh-160px)] min-h-[500px]">
          
          {/* Contacts Sidebar */}
          <div className="w-full md:w-80 border-r border-slate-800 flex flex-col bg-slate-950/50">
            <div className="p-4 border-b border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Kişi veya grup ara..." 
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {mockContacts.map((contact) => (
                <div 
                  key={contact.id} 
                  onClick={() => setActiveContact(contact)}
                  className={`flex items-center gap-3 p-4 cursor-pointer transition-colors border-b border-slate-800/50 ${activeContact.id === contact.id ? 'bg-slate-800/80 border-l-2 border-l-cyan-500' : 'hover:bg-slate-900'}`}
                >
                  <div className="relative">
                    <Avatar fallbackInitials={contact.name.substring(0, 2)} level={0} size="sm" />
                    {contact.online && <Circle className="w-3 h-3 absolute -bottom-0.5 -right-0.5 fill-emerald-500 text-slate-900" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className="text-sm font-semibold text-slate-200 truncate pr-2">{contact.name}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">{contact.time}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400 truncate pr-2 flex items-center gap-1">
                        {contact.role === "Veli" ? <Target className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {contact.lastMessage}
                      </span>
                      {contact.unread > 0 && (
                        <span className="w-4 h-4 bg-cyan-500 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-950 shrink-0">
                          {contact.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="hidden md:flex flex-1 flex-col bg-slate-900/20 relative">
            
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 backdrop-blur-md absolute top-0 w-full z-10">
              <div className="flex items-center gap-3">
                <Avatar fallbackInitials={activeContact.name.substring(0, 2)} level={0} size="sm" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">{activeContact.name}</span>
                  <span className="text-xs text-slate-400">{activeContact.role}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white">
                  <Video className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 pt-24 pb-24 flex flex-col gap-4">
              <div className="text-center mb-4">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">16 Mayıs 2026</span>
              </div>
              {mockChat.map((msg) => (
                <div key={msg.id} className={`flex flex-col max-w-[75%] ${msg.sender === 'me' ? 'self-end' : 'self-start'}`}>
                  <div className={`p-3 rounded-2xl ${
                    msg.sender === 'me' 
                    ? 'bg-cyan-600 text-white rounded-tr-sm' 
                    : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  <span className={`text-[10px] text-slate-500 mt-1 ${msg.sender === 'me' ? 'text-right' : 'text-left'}`}>
                    {msg.time}
                  </span>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 absolute bottom-0 w-full z-10 flex items-center gap-3">
              <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full">
                <Paperclip className="w-5 h-5" />
              </Button>
              <input 
                type="text" 
                placeholder="Mesajınızı yazın..." 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-full py-2.5 px-5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                onKeyDown={(e) => { if(e.key === 'Enter') setMessage(''); }}
              />
              <Button 
                onClick={() => setMessage('')}
                className="h-10 w-10 shrink-0 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full flex items-center justify-center p-0"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
