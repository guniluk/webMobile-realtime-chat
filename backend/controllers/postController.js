import mongoose from "mongoose";
import User from "../models/userModel.js";
import Post from "../models/postModel.js";
import cloudinary from "../lib/cloudinary.js";

// Get Single Post
const getPost = async (req, res) => {
  const { id: postId } = req.params;
  try {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(404).json({ error: "Post not found" });
    }

    const post = await Post.findById(postId).populate(
      "postedBy",
      "name username profilePic isFrozen",
    );

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.status(200).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getPost:", err.message);
  }
};

// Get Specific User's Posts (With Pagination)
const getUserPosts = async (req, res) => {
  const { username } = req.params;
  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ postedBy: user._id })
      .populate("postedBy", "name username profilePic isFrozen")
      .sort({
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getUserPosts:", err.message);
  }
};

// Create Post
const createPost = async (req, res) => {
  try {
    const { postedBy, content } = req.body;
    let { postImage } = req.body;

    if (!postedBy || !content) {
      return res
        .status(400)
        .json({ error: "PostedBy and content are required" });
    }

    if (postedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ error: "Unauthorized to create post" });
    }

    const user = await User.findById(postedBy);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (content.length > 500) {
      return res
        .status(400)
        .json({ error: "Content must be less than 500 characters" });
    }

    if (postImage) {
      const uploadedResponse = await cloudinary.uploader.upload(postImage);
      postImage = uploadedResponse.secure_url;
    }

    const newPost = new Post({
      postedBy,
      content,
      postImage,
    });

    await newPost.save();

    const populatedPost = await newPost.populate(
      "postedBy",
      "name username profilePic isFrozen",
    );

    res.status(201).json(populatedPost);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in createPost:", err.message);
  }
};

// Delete Post
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (post.postedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ error: "Unauthorized to delete post" });
    }

    if (post.postImage) {
      const publicId = post.postImage.split("/").pop().split(".")[0];
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (e) {
        console.log("Error destroying post image:", e);
      }
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in deletePost:", err.message);
  }
};

// Like / Unlike Post
const likeUnlikePost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const userLikedPost = post.likes.includes(userId);

    if (userLikedPost) {
      // Unlike post
      await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });
      res.status(200).json({ message: "Post unliked successfully" });
    } else {
      // Like post
      post.likes.push(userId);
      await post.save();
      res.status(200).json({ message: "Post liked successfully" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in likeUnlikePost:", err.message);
  }
};

// Reply to Post
const replyToPost = async (req, res) => {
  try {
    const { text } = req.body;
    const { id: postId } = req.params;
    const userId = req.user._id;
    const userProfilePic = req.user.profilePic;
    const username = req.user.username;

    if (!text) {
      return res.status(400).json({ error: "Text field is required" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const reply = {
      userId,
      text,
      userProfilePic,
      username,
    };

    post.replies.push(reply);
    await post.save();

    const savedReply = post.replies[post.replies.length - 1];

    res.status(200).json(savedReply);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in replyToPost:", err.message);
  }
};

// Delete Reply
const deleteReply = async (req, res) => {
  try {
    const { postId, replyId } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const reply = post.replies.id(replyId);
    if (!reply) {
      return res.status(404).json({ error: "Reply not found" });
    }

    // Only the owner of the reply or the owner of the post can delete the reply
    const isReplyOwner = reply.userId.toString() === userId.toString();
    const isPostOwner = post.postedBy.toString() === userId.toString();

    if (!isReplyOwner && !isPostOwner) {
      return res
        .status(401)
        .json({ error: "Unauthorized to delete this reply" });
    }

    post.replies.pull({ _id: replyId });
    await post.save();

    res
      .status(200)
      .json({ message: "Reply deleted successfully", replies: post.replies });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in deleteReply:", err.message);
  }
};

// Get Feed Posts (Get All Posts or Following Posts with Pagination)
const getFeedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { feedType } = req.query;

    let query = {};
    if (feedType === "following") {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      query = { postedBy: { $in: user.following } };
    }

    const feedPosts = await Post.find(query)
      .populate("postedBy", "name username profilePic isFrozen")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json(feedPosts);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getFeedPosts:", err.message);
  }
};

// Get Posts where the specific user replied (With Pagination)
const getUserRepliedPosts = async (req, res) => {
  const { username } = req.params;
  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Find posts containing a reply from the given user
    const posts = await Post.find({ "replies.username": username })
      .populate("postedBy", "name username profilePic isFrozen")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getUserRepliedPosts:", err.message);
  }
};

export {
  createPost,
  getPost,
  deletePost,
  likeUnlikePost,
  replyToPost,
  deleteReply,
  getFeedPosts,
  getUserPosts,
  getUserRepliedPosts,
};
