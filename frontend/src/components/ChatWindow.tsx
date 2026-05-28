"use client";

import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { MessageService } from "@/services/api";

interface ChatWindowProps {
  eventId: string;
  currentUser: any;
  organizerId?: string; // Optional: Only provided if a student wants to DM the organizer
}

export default function ChatWindow({ eventId, currentUser, organizerId }: ChatWindowProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [activeTab, setActiveTab] = useState<"public" | "private">("public");
  const [publicMessages, setPublicMessages] = useState<any[]>([]);
  const [privateMessages, setPrivateMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize socket and fetch history
  useEffect(() => {
    // Connect to backend Socket.IO server
    const newSocket = io("http://localhost:5000");
    setSocket(newSocket);

    // Join rooms
    newSocket.emit("join_public_room", { eventId });
    if (organizerId && currentUser._id !== organizerId) {
      newSocket.emit("join_private_room", { 
        eventId, 
        user1Id: currentUser._id, 
        user2Id: organizerId 
      });
    }

    // Load History
    const loadHistory = async () => {
      try {
        const pubRes = await MessageService.getPublicMessages(eventId);
        setPublicMessages(pubRes.data);

        if (organizerId && currentUser._id !== organizerId) {
          const privRes = await MessageService.getPrivateMessages(eventId, organizerId);
          setPrivateMessages(privRes.data);
        }
      } catch (err) {
        console.error("Failed to load message history", err);
      }
    };
    loadHistory();

    // Listeners
    newSocket.on("receive_public_message", (msg) => {
      setPublicMessages((prev) => [...prev, msg]);
    });

    newSocket.on("receive_private_message", (msg) => {
      setPrivateMessages((prev) => [...prev, msg]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [eventId, currentUser, organizerId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [publicMessages, privateMessages, activeTab]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    if (activeTab === "public") {
      socket.emit("send_public_message", {
        eventId,
        senderId: currentUser._id,
        message: input
      });
    } else if (activeTab === "private" && organizerId) {
      socket.emit("send_private_message", {
        eventId,
        senderId: currentUser._id,
        receiverId: organizerId,
        message: input
      });
    }

    setInput("");
  };

  const currentMessages = activeTab === "public" ? publicMessages : privateMessages;

  return (
    <div className="flex flex-col h-[500px] bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      {/* Tabs */}
      {organizerId && currentUser._id !== organizerId && (
        <div className="flex border-b border-gray-200">
          <button 
            onClick={() => setActiveTab("public")}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'public' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            Public Chat
          </button>
          <button 
            onClick={() => setActiveTab("private")}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'private' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            DM Organizer
          </button>
        </div>
      )}

      {/* Header if no tabs */}
      {(!organizerId || currentUser._id === organizerId) && (
        <div className="bg-blue-50 border-b border-blue-100 py-3 px-4">
          <h3 className="font-bold text-blue-800 text-sm">Event Public Chat</h3>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {currentMessages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm italic">
            No messages yet. Start the conversation!
          </div>
        ) : (
          currentMessages.map((msg, idx) => {
            const isMe = msg.senderId?._id === currentUser._id || msg.senderId === currentUser._id;
            
            return (
              <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <span className="text-xs text-gray-400 mb-1 px-1">
                  {isMe ? 'You' : msg.senderId?.name} 
                  {msg.senderId?.role === 'ORGANIZER' && <span className="ml-1 bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-bold">HOST</span>}
                </span>
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-200 text-gray-800 rounded-tl-none'}`}>
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-200 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <button 
          type="submit"
          disabled={!input.trim()}
          className="bg-blue-600 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
        >
          <svg className="w-4 h-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
        </button>
      </form>
    </div>
  );
}
