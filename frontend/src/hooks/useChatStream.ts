import { useState, useEffect, useRef, useCallback } from 'react';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
  confidenceScore?: number;
  requiresEscalation?: boolean;
  steps?: string[];
};

export function useChatStream() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  
  // Use state for session ID so we can swap it
  const [sessionId, setSessionId] = useState<string>(() => Math.random().toString(36).substring(7));

  useEffect(() => {
    // Disconnect old socket if changing session
    if (socketRef.current) {
      socketRef.current.close();
    }

    // Auto-detect WebSocket protocol based on HTTPS/HTTP
    const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = typeof window !== 'undefined' ? window.location.host : 'localhost:3001';
    const wsUrl = `${protocol}//${host}`;
    
    const socket = new WebSocket(`${wsUrl}/api/chat/ws/${sessionId}`);
    
    socket.onopen = () => console.log(`Connected to chat WS for session ${sessionId}`);
    
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        
        if (payload.type === 'status') {
          setStatus(payload.data);
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'assistant') {
              const updated = [...prev];
              updated[updated.length - 1] = { 
                ...last, 
                steps: [...(last.steps || []), payload.data] 
              };
              return updated;
            } else {
              return [...prev, { id: Date.now().toString(), role: 'assistant', content: '', steps: [payload.data] }];
            }
          });
        } else if (payload.type === 'chunk') {
          setStatus('');
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'assistant') {
              // Update last message
              const updated = [...prev];
              updated[updated.length - 1] = { ...last, content: last.content + payload.data };
              return updated;
            } else {
              // Create new assistant message
              return [...prev, { id: Date.now().toString(), role: 'assistant', content: payload.data, steps: [] }];
            }
          });
        } else if (payload.type === 'sources') {
          // Add sources to the upcoming assistant message
          setMessages(prev => {
             const last = prev[prev.length - 1];
             if (last && last.role === 'assistant') {
                 const updated = [...prev];
                 updated[updated.length - 1] = { ...last, sources: payload.data };
                 return updated;
             }
             return [...prev, { id: Date.now().toString(), role: 'assistant', content: '', sources: payload.data, steps: [] }];
          });
        } else if (payload.type === 'done') {
          setIsTyping(false);
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'assistant') {
              const updated = [...prev];
              updated[updated.length - 1] = { 
                ...last, 
                confidenceScore: payload.data.confidence_score,
                requiresEscalation: payload.data.requires_escalation
              };
              return updated;
            }
            return prev;
          });
        }
      } catch (e) {
        console.warn("Received non-JSON message", event.data);
      }
    };

    socketRef.current = socket;

    return () => {
      socket.close();
    };
  }, [sessionId]); // reconnect if sessionId changes

  const sendMessage = useCallback((content: string) => {
    if (!content.trim() || !socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setStatus('Thinking...');
    
    socketRef.current.send(JSON.stringify({ message: content }));
  }, []);

  const loadSession = useCallback((id: string, savedMessages: Message[]) => {
    setSessionId(id);
    setMessages(savedMessages);
    setStatus('');
    setIsTyping(false);
  }, []);

  return { messages, status, isTyping, sendMessage, sessionId, loadSession };
}
