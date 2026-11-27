import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Send,
  MessageSquare,
  Search,
  ExternalLink,
  ChevronLeft,
  Circle,
  CheckCheck,
} from 'lucide-react';
import { chatApi } from '../../lib/chatApi';
import { connectSocket, getSocket } from '../../lib/socket';
import { useAuth } from '../../hooks/useAuth';
import { Message } from '../../types/chat';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedConversationId = searchParams.get('conversationId') || '';
  
  const [searchTerm, setSearchTerm] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize socket connection
  useEffect(() => {
    const socket = connectSocket();

    const handleNewMessage = (msg: Message) => {
      queryClient.setQueryData<Message[]>(
        ['chat-messages', msg.conversationId],
        (old = []) => [...old, msg],
      );
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    };

    const handleTyping = (data: { conversationId: string; userName: string; isTyping: boolean }) => {
      if (data.conversationId === selectedConversationId) {
        setIsTyping(data.isTyping ? data.userName : null);
      }
    };

    socket.on('receive_message', handleNewMessage);
    socket.on('user_typing', handleTyping);

    return () => {
      socket.off('receive_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
    };
  }, [selectedConversationId, queryClient]);

  // Join/leave conversation socket rooms
  useEffect(() => {
    const socket = getSocket();
    if (socket && selectedConversationId) {
      socket.emit('join_conversation', selectedConversationId);
      // Mark read when entering conversation
      chatApi.markAsRead(selectedConversationId).catch(() => {});
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });

      return () => {
        socket.emit('leave_conversation', selectedConversationId);
      };
    }
  }, [selectedConversationId, queryClient]);

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch all user conversations
  const { data: conversations = [], isLoading: isLoadingConversations } = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: chatApi.getConversations,
    refetchInterval: 15000,
  });

  // Fetch messages for active conversation
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ['chat-messages', selectedConversationId],
    queryFn: () => chatApi.getMessages(selectedConversationId),
    enabled: !!selectedConversationId,
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send message mutation
  const sendMutation = useMutation({
    mutationFn: (content: string) => chatApi.sendMessage(selectedConversationId, content),
    onSuccess: (newMsg) => {
      setMessageInput('');
      queryClient.setQueryData<Message[]>(
        ['chat-messages', selectedConversationId],
        (old = []) => [...old, newMsg],
      );
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || sendMutation.isPending) return;

    const socket = getSocket();
    if (socket) {
      socket.emit('typing_stop', { conversationId: selectedConversationId });
    }
    sendMutation.mutate(messageInput.trim());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    const socket = getSocket();
    if (socket && user && selectedConversationId) {
      socket.emit('typing_start', {
        conversationId: selectedConversationId,
        userName: user.name,
      });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing_stop', { conversationId: selectedConversationId });
      }, 2000);
    }
  };

  const activeConversation = conversations.find((c) => c._id === selectedConversationId);
  const otherParticipant = activeConversation?.participants.find((p) => p._id !== user?.id);

  const filteredConversations = conversations.filter((c) => {
    const other = c.participants.find((p) => p._id !== user?.id);
    return other?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           c.listingId?.title.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl h-[calc(100vh-10rem)] min-h-[500px] flex">
        {/* Left Panel: Conversation List */}
        <div
          className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col bg-slate-50/50 ${
            selectedConversationId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header & Search */}
          <div className="p-4 border-b border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                Messages
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                {conversations.length}
              </span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Conversations Scroll Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {isLoadingConversations ? (
              <div className="p-8 text-center text-xs text-slate-400 animate-pulse">Loading conversations...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquare className="h-8 w-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium text-slate-500">No conversations found</p>
                <p className="text-[11px] text-slate-400">Reach out to a seller or reporter to start chatting!</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const other = conv.participants.find((p) => p._id !== user?.id);
                const isSelected = conv._id === selectedConversationId;
                const unread = conv.unreadCounts?.[user?.id || ''] || 0;

                return (
                  <button
                    key={conv._id}
                    onClick={() => setSearchParams({ conversationId: conv._id })}
                    className={`w-full text-left p-4 transition flex items-start gap-3 hover:bg-white ${
                      isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-600' : ''
                    }`}
                  >
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 font-bold text-indigo-700 text-sm">
                      {other?.name?.charAt(0).toUpperCase() || 'U'}
                      {unread > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow">
                          {unread}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 truncate">{other?.name}</span>
                        {conv.lastMessageAt && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(conv.lastMessageAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>

                      {conv.listingId && (
                        <div className="text-[11px] font-medium text-indigo-600 truncate mt-0.5">
                          📌 {conv.listingId.title}
                        </div>
                      )}

                      <p className="text-xs text-slate-500 truncate mt-1">
                        {conv.lastMessage?.content || 'Started a conversation'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Active Chat Thread */}
        <div
          className={`flex-1 flex flex-col bg-white ${
            selectedConversationId ? 'flex' : 'hidden md:flex items-center justify-center'
          }`}
        >
          {selectedConversationId && activeConversation ? (
            <>
              {/* Chat Thread Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white/80 backdrop-blur z-10">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSearchParams({})}
                    className="md:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 font-bold text-indigo-700">
                    {otherParticipant?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{otherParticipant?.name}</h2>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" />
                      <span>{otherParticipant?.role}</span>
                    </div>
                  </div>
                </div>

                {/* Linked Listing Banner if present */}
                {activeConversation.listingId && (
                  <Link
                    to={`/marketplace/${activeConversation.listingId._id}`}
                    className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
                  >
                    <span>{activeConversation.listingId.title}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {/* Message History Thread */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30">
                {isLoadingMessages ? (
                  <div className="p-8 text-center text-xs text-slate-400 animate-pulse">Loading message history...</div>
                ) : messages.length === 0 ? (
                  <div className="p-12 text-center text-xs text-slate-400">
                    No messages yet. Say hello to get the conversation started!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId._id === user?.id;

                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm leading-relaxed ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-br-xs'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1">
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMe && <CheckCheck className="h-3 w-3 text-indigo-400" />}
                        </div>
                      </div>
                    );
                  })
                )}
                {isTyping && (
                  <div className="text-xs text-slate-400 italic animate-pulse">
                    {isTyping} is typing...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Box */}
              <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-slate-200 bg-white">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={messageInput}
                    onChange={handleInputChange}
                    className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none transition"
                  />
                  <button
                    type="submit"
                    disabled={!messageInput.trim() || sendMutation.isPending}
                    className="rounded-2xl bg-indigo-600 p-3 text-white shadow-md hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="p-12 text-center space-y-3">
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600">
                <MessageSquare className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Select a Conversation</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Choose a dialogue from the list on the left or reach out directly to a campus seller or reporter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
