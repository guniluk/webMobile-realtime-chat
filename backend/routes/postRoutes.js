import express from "express";
import {
  createPost,
  getPost,
  deletePost,
  likeUnlikePost,
  replyToPost,
  deleteReply,
  getFeedPosts,
  getUserPosts,
  getUserRepliedPosts,
} from "../controllers/postController.js";
import protectRoute from "../middleware/protectRoute.js";

const router = express.Router();

router.get("/feed", protectRoute, getFeedPosts);
router.get("/user/replies/:username", getUserRepliedPosts);
router.get("/user/:username", getUserPosts);
router.get("/:id", getPost);

router.post("/create", protectRoute, createPost);
router.delete("/:id", protectRoute, deletePost);
router.put("/like/:id", protectRoute, likeUnlikePost);
router.put("/reply/:id", protectRoute, replyToPost);
router.delete("/reply/:postId/:replyId", protectRoute, deleteReply);

export default router;
