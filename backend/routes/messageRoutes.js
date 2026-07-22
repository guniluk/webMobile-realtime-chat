import express from "express";
import {
  sendMessage,
  getMessages,
  getConversations,
  readMessage,
  deleteConversation,
} from "../controllers/messageController.js";
import protectRoute from "../middleware/protectRoute.js";

const router = express.Router();

router.post("/", protectRoute, sendMessage);
router.get("/conversations", protectRoute, getConversations);
router.get("/:otherUserId", protectRoute, getMessages);
router.put("/seen/:otherUserId", protectRoute, readMessage);
router.delete("/conversation/:id", protectRoute, deleteConversation);

export default router;
