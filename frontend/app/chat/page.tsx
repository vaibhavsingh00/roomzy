"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { api, getToken } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000";

export default function ChatPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [otherUserId, setOtherUserId] = useState("");
  const [messages, setMessages] = useState<
    { body: string; senderId: string; createdAt: string }[]
  >([]);
  const [text, setText] = useState("");
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    const token = getToken();
    if (!token || !user) return;
    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;
    socket.on("new_message", (msg) => {
      setMessages((m) => [...m, msg]);
    });
    return () => {
      socket.disconnect();
    };
  }, [user]);

  const join = async (targetId?: string) => {
    const idToJoin = targetId || otherUserId;
    if (!idToJoin) return;
    socketRef.current?.emit("join_conversation", idToJoin);
    const res = await api<{ messages: typeof messages }>(`/messages/${idToJoin}`);
    setMessages(res.messages);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && user) {
      const searchParams = new URLSearchParams(window.location.search);
      const userIdParam = searchParams.get("userId");
      if (userIdParam) {
        setOtherUserId(userIdParam);
        if (socketRef.current) {
          join(userIdParam);
        }
      }
    }
  }, [user, socketRef.current]);

  const send = () => {
    if (!text || !otherUserId) return;
    socketRef.current?.emit("send_message", {
      receiverId: otherUserId,
      body: text,
    });
    setMessages((m) => [
      ...m,
      { body: text, senderId: user!.id, createdAt: new Date().toISOString() },
    ]);
    setText("");
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Chat</h1>
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Other user ID"
          className="flex-1 border rounded px-3 py-2"
          value={otherUserId}
          onChange={(e) => setOtherUserId(e.target.value)}
        />
        <button onClick={() => join()} className="bg-brand-600 text-white px-3 rounded-lg">
          Open
        </button>
      </div>
      <div className="border rounded-xl h-80 overflow-y-auto p-3 bg-white mb-3 space-y-2">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm max-w-[80%] p-2 rounded ${
              m.senderId === user?.id ? "ml-auto bg-brand-100" : "bg-gray-100"
            }`}
          >
            {m.body}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded px-3 py-2"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <button onClick={send} className="bg-brand-600 text-white px-4 rounded-lg">
          Send
        </button>
      </div>
    </div>
  );
}
