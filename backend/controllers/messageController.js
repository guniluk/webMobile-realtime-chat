import Conversation from "../models/conversationModel.js";
import Message from "../models/messageModel.js";
import { getRecipientSocketId, io } from "../socket/socket.js";
import cloudinary from "../lib/cloudinary.js";

// Send Message
const sendMessage = async (req, res) => {
  try {
    const { recipientId, message } = req.body;
    let { img } = req.body;
    const senderId = req.user._id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, recipientId] },
    });

    if (!conversation) {
      conversation = new Conversation({
        participants: [senderId, recipientId],
        lastMessage: {
          text: message || "",
          sender: senderId,
        },
      });
      await conversation.save();
    }

    let imgUrl = "";
    if (img) {
      const uploadedResponse = await cloudinary.uploader.upload(img);
      imgUrl = uploadedResponse.secure_url;
    }

    const newMessage = new Message({
      conversationId: conversation._id,
      sender: senderId,
      recipient: recipientId,
      text: message || "",
      image: imgUrl,
    });

    await Promise.all([
      newMessage.save(),
      conversation.updateOne({
        lastMessage: {
          text: message || (img ? "sent an image" : ""),
          sender: senderId,
          seen: false,
        },
      }),
    ]);

    // Real-time communication via Socket.io
    const recipientSocketId = getRecipientSocketId(recipientId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in sendMessage:", err.message);
  }
};

// Get Messages
const getMessages = async (req, res) => {
  const { otherUserId } = req.params;
  const userId = req.user._id;
  try {
    const conversation = await Conversation.findOne({
      participants: { $all: [userId, otherUserId] },
    });

    if (!conversation) {
      return res.status(200).json([]);
    }

    const messages = await Message.find({
      conversationId: conversation._id,
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getMessages:", err.message);
  }
};

// Get Conversations list
const getConversations = async (req, res) => {
  const userId = req.user._id;
  try {
    const conversations = await Conversation.find({
      participants: userId,
    }).populate({
      path: "participants",
      select: "username profilePic name",
    });

    // Remove the current user from participants array to make it easier for frontend
    conversations.forEach((conversation) => {
      conversation.participants = conversation.participants.filter(
        (p) => p._id.toString() !== userId.toString(),
      );
    });

    res.status(200).json(conversations);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getConversations:", err.message);
  }
};

// Read / Mark messages as seen
const readMessage = async (req, res) => {
  const { otherUserId } = req.params;
  const userId = req.user._id;
  try {
    const conversation = await Conversation.findOne({
      participants: { $all: [userId, otherUserId] },
    });

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    await Message.updateMany(
      { conversationId: conversation._id, recipient: userId, seen: false },
      { $set: { seen: true } },
    );

    await Conversation.updateOne(
      { _id: conversation._id },
      { $set: { "lastMessage.seen": true } },
    );

    // Notify the other user that messages are read
    const recipientSocketId = getRecipientSocketId(otherUserId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit("messagesSeen", {
        conversationId: conversation._id,
      });
    }

    res.status(200).json({ status: "success" });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in readMessage:", err.message);
  }
};

// Delete Conversation and its messages
const deleteConversation = async (req, res) => {
  const { id: conversationId } = req.params;
  const userId = req.user._id;
  try {
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // Check if the user is a participant of the conversation
    const isParticipant = conversation.participants.includes(userId);
    if (!isParticipant) {
      return res
        .status(401)
        .json({ error: "Unauthorized to delete this conversation" });
    }

    // Find the other participant to notify them
    const otherUserId = conversation.participants.find(
      (id) => id.toString() !== userId.toString(),
    );

    // Delete all messages associated with the conversation
    await Message.deleteMany({ conversationId });

    // Delete the conversation document
    await Conversation.findByIdAndDelete(conversationId);

    // Notify the other user in real-time
    if (otherUserId) {
      const recipientSocketId = getRecipientSocketId(otherUserId.toString());
      if (recipientSocketId) {
        io.to(recipientSocketId).emit("conversationDeleted", {
          conversationId,
        });
      }
    }

    res.status(200).json({ message: "Conversation deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in deleteConversation:", err.message);
  }
};

export {
  sendMessage,
  getMessages,
  getConversations,
  readMessage,
  deleteConversation,
};
