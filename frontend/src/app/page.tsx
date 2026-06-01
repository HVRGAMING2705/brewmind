"use client";

import ChatWidget from "@/components/ChatWidget";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="flex h-screen w-full flex-col bg-[#131314] text-neutral-200 overflow-hidden m-0 p-0">
      <ChatWidget />
    </main>
  );
}
