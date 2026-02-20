import Conversation from "../Models/conversationModels.js";
import Message from "../Models/messageSchema.js";
import { getReciverSocketId,io,getSenderSocketId } from "../Socket/socket.js";

// import Conversation from "../Models/conversationModels.js";
// import Message from "../Models/messageSchema.js";
// import { getReciverSocketId, io } from "../Socket/socket.js";

export const sendMessage = async (req, res) => {
  try {
    const { messages } = req.body;
    const { id: reciverId } = req.params;
    const senderId = req.user._id;   // ⭐ better way

    let chats = await Conversation.findOne({
      participants: { $all: [senderId, reciverId] },
    });

    if (!chats) {
      chats = await Conversation.create({
        participants: [senderId, reciverId],
      });
    }

    const newMessage = await Message.create({
      senderId,
      reciverId,
      message: messages,
      conversationId: chats._id,
      status: "sent",
    });

    chats.messages.push(newMessage._id);
    await chats.save();

    // ⭐ socket realtime
    const reciverSocketId = getReciverSocketId(reciverId);
    if (reciverSocketId) {
      io.to(reciverSocketId).emit("newMessage", newMessage);
    }
    
    res.status(201).json(newMessage);

  } catch (error) {
    console.log("error in sendMessage", error);
    res.status(500).json({ success: false, message: error.message });
  }
};




export const getMessages = async (req, res) => {
  try {
    const { id: reciverId } = req.params;
    const senderId = req.user._id;   // ⭐ FIX

    const chats = await Conversation.findOne({
      participants: { $all: [senderId, reciverId] },
    }).populate("messages");

    if (!chats) return res.status(200).json([]);

    res.status(200).json(chats.messages);
  } catch (error) {
    console.log(`error in getMessage ${error}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

