import React, { useEffect, useState, useRef } from 'react';
import userConversation from '../../Zustans/useConversation';
import { useAuth } from '../../context/AuthContext';
import { TiMessages } from "react-icons/ti";
import { IoArrowBackSharp, IoSend } from 'react-icons/io5';
import axios from 'axios';
import { useSocketContext } from '../../context/SocketContext';
import notify from '../../assets/sound/notification.mp3';
import EmojiPicker from "emoji-picker-react";
import { BsEmojiSmile } from "react-icons/bs";

const MessageContainer = ({ onBackUser }) => {

  const { messages = [], selectedConversation, setMessage, addMessage, clearMessages } = userConversation();
  const { socket } = useSocketContext();
  const { authUser } = useAuth();
  const [showEmoji, setShowEmoji] = useState(false);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendData, setSendData] = useState("");
  const [isTyping, setIsTyping] = useState(false);


  const lastMessageRef = useRef(null);

  /* ==============================
     🔔 SOCKET LISTENER (FIXED)
  =============================== */
 useEffect(() => {
  if (!socket) return;

 const handleNewMessage = (newMessage) => {
  const isReceiver = newMessage.senderId !== authUser._id;

  // 🔔 play sound only for receiver
  if (isReceiver) {
    const sound = new Audio(notify);
    sound.play().catch(() => {});
  }

  // ⭐ add message in chat
  if (
    newMessage.senderId === selectedConversation?._id ||
    newMessage.reciverId === selectedConversation?._id
  ) {
    addMessage(newMessage);
  }

  // ⭐ delivered only if receiver
  if (isReceiver) {
    socket.emit("messageDelivered", {
      messageId: newMessage._id,
      to: newMessage.senderId
    });
  }
};

  const handleTyping = ({ from }) => {
    if (from === selectedConversation?._id) {
      setIsTyping(true);
    }
  };

  const handleStopTyping = ({ from }) => {
    if (from === selectedConversation?._id) {
      setIsTyping(false);
    }
  };

  socket.on("newMessage", handleNewMessage);
  socket.on("typing", handleTyping);
  socket.on("stopTyping", handleStopTyping);

  return () => {
    socket.off("newMessage", handleNewMessage);
    socket.off("typing", handleTyping);
    socket.off("stopTyping", handleStopTyping);
  };
}, [socket, selectedConversation?._id, authUser._id, addMessage]);

  /* ==============================
     📜 AUTO SCROLL
  =============================== */
  useEffect(() => {
  lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, isTyping]);


  /* ==============================
     📩 FETCH MESSAGES (FIXED)
  =============================== */
  useEffect(() => {
    const getMessages = async () => {
      if (!selectedConversation?._id) return;

      clearMessages();

      setLoading(true);
      try {
        const res = await axios.get(`/api/message/${selectedConversation._id}`);

        const safeMessages =
          Array.isArray(res.data)
            ? res.data
            : res.data.messages || [];

        setMessage(safeMessages);

      } catch (error) {
        console.log(error);
        setMessage([]);
      } finally {
        setLoading(false);
      }
    };

    getMessages();

  }, [selectedConversation?._id, clearMessages, setMessage]);

  useEffect(() => {
  if (!socket || !selectedConversation?._id) return;

  messages.forEach((msg) => {
    if (msg.senderId === selectedConversation._id && msg.status !== "seen") {
      socket.emit("messageSeen", {
        messageId: msg._id,
        to: msg.senderId
      });
    }
  });
}, [messages]);


  // console.log(selectedConversation);
  /* ==============================
     ✍ HANDLE INPUT
  =============================== */
 const handleMessages = (e) => {
  setSendData(e.target.value);

  if (!socket || !selectedConversation?._id) return;

  socket.emit("typing", { to: selectedConversation._id });

  clearTimeout(window.typingTimeout);
  window.typingTimeout = setTimeout(() => {
    socket.emit("stopTyping", { to: selectedConversation._id });
  }, 800);
};

/* ==============================
     📤 Handle Emoji
  =============================== */
  const handleEmoji = (emojiData) => {
  setSendData((prev) => prev + emojiData.emoji);
  setShowEmoji(false);
};


  /* ==============================
     📤 SEND MESSAGE (FIXED)
  =============================== */
  const handleSubmit = async () => {
  if (!sendData.trim() || !selectedConversation?._id) return;

  setSending(true);

  try {
    const res = await axios.post(
      `/api/message/send/${selectedConversation._id}`,
      { messages: sendData }
    );

    // ⭐ ADD THIS → instant UI update for sender
    addMessage(res.data);

    setSendData("");

  } catch (error) {
    console.log("Send message error:", error);
  } finally {
    setSending(false);
  }
  setShowEmoji(false);

};



  return (
    <div className='md:min-w-[500px] h-[99%] flex flex-col py-2'>

      {selectedConversation === null ? (
        <div className='flex items-center justify-center w-full h-full'>
          <div className='px-4 text-center text-2xl text-gray-950 font-semibold flex flex-col items-center gap-2'>
            <p className='text-2xl'>Welcome!! 👋 {authUser.username} 😉</p>
            <p className="text-lg">Select a chat to start messaging</p>
            <TiMessages className='text-6xl text-center' />
          </div>
        </div>
      ) : (
        <>
          {/* HEADER */}
          <div className='flex justify-between gap-1 bg-sky-600 md:px-2 rounded-lg h-10 md:h-12'>
            <div className='flex gap-2 items-center w-full'>
              <div className='md:hidden ml-1'>
                <button
                  onClick={() => onBackUser(true)}
                  className='bg-white rounded-full px-2 py-1'
                >
                  <IoArrowBackSharp size={25} />
                </button>
                

              </div>

              <div className='flex gap-2 mr-2'>
                <img
                  className='rounded-full w-6 h-6 md:w-10 md:h-10'
                  src={`http://localhost:3000${selectedConversation.image}`}
                  alt="profile"
                />
                <span className='text-gray-950 self-center text-sm md:text-xl font-bold'>
                  {selectedConversation?.username}
                </span>
              </div>
             

            </div>
          </div>

          {/* MESSAGES */}
          <div className='flex-1 overflow-auto px-2'>

            {loading && (
              <div className="flex w-full h-full items-center justify-center">
                <div className="loading loading-spinner"></div>
              </div>
            )}

            {!loading && Array.isArray(messages) && messages.length === 0 && (
              <p className='text-center text-white mt-4'>
                Send a message to start Conversation
              </p>
            )}

            {!loading && Array.isArray(messages) && messages.map((message, index) => (
              <div
                key={message._id || index}
                ref={index === messages.length - 1 ? lastMessageRef : null}
              >
                <div className={`chat ${message.senderId === authUser._id ? 'chat-end' : 'chat-start'}`}>
                  <div className={`chat-bubble ${message.senderId === authUser._id ? 'bg-sky-600' : ''}`}>
                    {message.message || message.messages}
                  </div>
                  <div className="chat-footer text-[10px] opacity-80">
                    {new Date(message.createdAt).toLocaleDateString('en-IN')}{" "}
                    {new Date(message.createdAt).toLocaleTimeString('en-IN', {
                      hour: 'numeric',
                      minute: 'numeric'
                    })}
                  </div>
                  
                </div>
                
              </div>
              
            ))}
             {isTyping && (
  <div ref={lastMessageRef} className="chat chat-start">
    <div className="chat-bubble bg-gray-300">
      <div className="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
)}

          </div>

          {/* INPUT */}
        <div className='w-full rounded-full flex items-center bg-white px-2 relative'>

          <div className='w-full rounded-full flex items-center bg-white px-2'>
            <button
            type="button"
            onClick={() => setShowEmoji(!showEmoji)}
            className="px-2"
            >
            <BsEmojiSmile size={22} className="text-gray-600" />
              </button>
            {showEmoji && (
            <div className="absolute bottom-14 left-2 z-50">
            <EmojiPicker onEmojiClick={handleEmoji} />
            </div>
         )}
            <input
              value={sendData}
              onChange={handleMessages}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              type='text'
              className='w-full bg-transparent outline-none px-4 py-2'
              placeholder="Type message..."
            />

            <button type="button" onClick={handleSubmit}>
              {sending ? (
                <div className='loading loading-spinner'></div>
              ) : (
                <IoSend size={25} className='text-sky-700 cursor-pointer' />
              )}
            </button>
            </div>
          </div>
          </>
        
        )}
    </div>
  );
};

export default MessageContainer;
