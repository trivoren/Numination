"use client";

import { ChatProvider } from "@/app/chat/components/ChatContext";
import Sidebar from "@/app/chat/components/Sidebar";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ChatProvider>
      <div className="flex h-screen w-full overflow-hidden bg-[#f8f9fc] text-gray-900">
        {/* Sidebar */}
        <Sidebar />

        {/* Área Principal */}
        <div className="flex-1 flex flex-col bg-[#f8f9fc] relative min-w-0">
          {children}
        </div>
      </div>
    </ChatProvider>
  );
}
