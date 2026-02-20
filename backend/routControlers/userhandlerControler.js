import Conversation from "../Models/conversationModels.js";
import User from "../Models/userModels.js";

export const getUserBySearch = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "User not logged in" });
    }

    const search = req.query.search || '';
    const currentUserID = req.user._id; // ✅ fixed

    const users = await User.find({
      $and: [
        {
          $or: [
            { username: { $regex: '.*' + search + '.*', $options: 'i' } },
            { fullname: { $regex: '.*' + search + '.*', $options: 'i' } }
          ]
        },
        { _id: { $ne: currentUserID } }
      ]
    })
    .select("-password")
    .select("email");

    res.status(200).json(users);

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};


export const getCorrentChatters = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "User not logged in" });
    }

    const currentUserID = req.user._id; // ✅ fixed

    const currenTChatters = await Conversation.find({
      participants: currentUserID
    }).sort({ updatedAt: -1 });

    if (!currenTChatters || currenTChatters.length === 0) {
      return res.status(200).json([]);
    }

    const participantIDs = currenTChatters.reduce((ids, conversation) => {
      const otherParticipants = conversation.participants.filter(id => id.toString() !== currentUserID.toString());
      return [...ids, ...otherParticipants];
    }, []);

    const users = await User.find({ _id: { $in: participantIDs } }).select("-password -email");

    // Ensure order matches participantIDs
    const orderedUsers = participantIDs.map(id => users.find(u => u._id.toString() === id.toString()));

    res.status(200).json(orderedUsers);

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};