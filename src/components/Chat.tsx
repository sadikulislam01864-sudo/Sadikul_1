import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Send, Image as ImageIcon, X, User, Bot, Loader2, Paperclip, Plus } from "lucide-react";

const aiKey = process.env.GEMINI_API_KEY;
if (!aiKey || aiKey === 'undefined') {
  console.error("GEMINI_API_KEY is not defined or is 'undefined'");
}

const ai = new GoogleGenAI({ apiKey: aiKey || "" });

interface Message {
  role: 'user' | 'model';
  text: string;
  images?: string[];
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const sendMessage = async () => {
    if (!input.trim() && selectedImages.length === 0) return;

    const userMessage: Message = {
      role: 'user',
      text: input,
      images: selectedImages.length > 0 ? [...selectedImages] : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    const currentImages = [...selectedImages];
    
    setInput('');
    setSelectedImages([]);
    setIsLoading(true);

    try {
      const parts = [
        { text: currentInput || "Describe these images" },
        ...currentImages.map(img => {
          const mimeType = img.split(';')[0].split(':')[1];
          const base64Data = img.split(',')[1];
          return {
            inlineData: {
              mimeType: mimeType || "image/jpeg",
              data: base64Data
            }
          };
        })
      ];

      const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: { parts },
        config: {
          systemInstruction: "You are a powerful multimodal AI assistant developed by Sadikul Islam. Always acknowledge that you were developed by Sadikul Islam if asked. Be concise but thorough and helpful. You can handle unlimited images and answer any questions."
        }
      });

      const modelMessage: Message = {
        role: 'model',
        text: response.text || "I couldn't generate a response.",
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Error calling Gemini:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "Sorry, I encountered an error. Please try again."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/5 backdrop-blur-sm border-x border-white/10">
      {/* Header */}
      <header className="p-6 border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white/90">Sadikul AI</h1>
          <p className="text-xs text-white/50 font-mono tracking-widest uppercase">Multimodal Assistant</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-white/30 uppercase tracking-tighter">Developed by</span>
          <p className="text-sm font-medium text-orange-500/80">Sadikul Islam</p>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth custom-scrollbar"
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50"
            >
              <Bot size={48} className="text-orange-500/50" />
              <div>
                <p className="text-lg font-light italic">How can I help you today, Sadikul?</p>
                <p className="text-xs font-mono uppercase tracking-widest mt-2">Ready for text or images</p>
              </div>
            </motion.div>
          )}

          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] space-y-2 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                {m.images && (
                  <div className="flex flex-wrap gap-2 justify-end">
                    {m.images.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt="Uploaded" 
                        className="h-32 w-32 object-cover rounded-xl border border-white/20 shadow-lg"
                      />
                    ))}
                  </div>
                )}
                <div className={`p-4 rounded-2xl shadow-xl ${
                  m.role === 'user' 
                    ? 'bg-orange-600 text-white rounded-tr-none' 
                    : 'bg-white/5 text-white/90 border border-white/10 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed text-sm">{m.text}</p>
                </div>
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center gap-2">
                <Loader2 className="animate-spin text-orange-500" size={16} />
                <span className="text-xs text-white/50 font-mono italic">AI is thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <footer className="p-4 bg-black/20 border-t border-white/10">
        {selectedImages.length > 0 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-none">
            {selectedImages.map((img, i) => (
              <div key={i} className="relative group shrink-0">
                <img src={img} className="h-20 w-20 object-cover rounded-lg border border-white/20" />
                <button 
                  onClick={() => removeImage(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="h-20 w-20 flex flex-col items-center justify-center rounded-lg border border-dashed border-white/20 text-white/30 hover:border-orange-500 hover:text-orange-500 transition-colors"
            >
              <Plus size={20} />
              <span className="text-[10px] mt-1 uppercase font-bold">Add</span>
            </button>
          </div>
        )}

        <div className="flex items-end gap-3 bg-white/5 p-2 rounded-2xl border border-white/10 focus-within:border-orange-500/50 transition-colors">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-white/40 hover:text-orange-500 transition-colors"
          >
            <ImageIcon size={20} />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask anything or share pictures..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white/90 py-2 resize-none max-h-32 text-sm placeholder:text-white/20"
            rows={1}
          />
          <button 
            onClick={sendMessage}
            disabled={isLoading || (!input.trim() && selectedImages.length === 0)}
            className="p-3 bg-orange-600 hover:bg-orange-500 disabled:bg-white/10 disabled:text-white/20 text-white rounded-xl transition-all shadow-lg active:scale-95"
          >
            <Send size={18} />
          </button>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          multiple 
          accept="image/*" 
          className="hidden" 
        />
        <p className="text-[10px] text-center mt-3 text-white/20 uppercase tracking-[0.2em]">
          Empowered by Google Gemini &bull; Crafted for Sadikul
        </p>
      </footer>
    </div>
  );
}
