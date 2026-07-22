import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/userModel.js";
import Post from "../models/postModel.js";
import generateTokenAndSetCookie from "../lib/generateTokenAndSetCookie.js";
import cloudinary from "../lib/cloudinary.js";

// Signup User
const signupUser = async (req, res) => {
  try {
    let { name, email, username, password } = req.body;

    if (!name || !email || !username || !password) {
      return res.status(400).json({ error: "Please fill all fields" });
    }

    email = email.trim().toLowerCase();
    username = username.trim().toLowerCase();

    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ error: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      username,
      password: hashedPassword,
    });

    await newUser.save();

    if (newUser) {
      const token = generateTokenAndSetCookie(newUser._id, res);
      res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        username: newUser.username,
        bio: newUser.bio,
        profilePic: newUser.profilePic,
        token,
      });
    } else {
      res.status(400).json({ error: "Invalid user data" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in signupUser:", err.message);
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    let { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Please enter all fields" });
    }

    username = username.trim().toLowerCase();

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    // Unfreeze account if frozen
    if (user.isFrozen) {
      user.isFrozen = false;
      await user.save();
    }

    const token = generateTokenAndSetCookie(user._id, res);

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      bio: user.bio,
      profilePic: user.profilePic,
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in loginUser:", err.message);
  }
};

// Logout User
const logoutUser = async (req, res) => {
  try {
    res.cookie("jwt", "", { maxAge: 1 });
    res.status(200).json({ message: "User logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in logoutUser:", err.message);
  }
};

// Get User Profile (by username or query userId)
const getUserProfile = async (req, res) => {
  const { query } = req.params; // query can be userId or username

  try {
    let user;
    if (mongoose.Types.ObjectId.isValid(query)) {
      user = await User.findOne({ _id: query }).select("-password");
    }

    // If not found by ID or query is not a valid ObjectId, search by username
    if (!user) {
      user = await User.findOne({ username: query }).select("-password");
    }

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getUserProfile:", err.message);
  }
};

// Follow / Unfollow User
const followUnfollowUser = async (req, res) => {
  try {
    const { id } = req.params;
    const userToModify = await User.findById(id);
    const currentUser = await User.findById(req.user._id);

    if (id === req.user._id.toString()) {
      return res
        .status(400)
        .json({ error: "You cannot follow/unfollow yourself" });
    }

    if (!userToModify || !currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const isFollowing = currentUser.following.includes(id);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(id, { $pull: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });
      res.status(200).json({ message: "User unfollowed successfully" });
    } else {
      // Follow
      await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $push: { following: id } });
      res.status(200).json({ message: "User followed successfully" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in followUnfollowUser:", err.message);
  }
};

// Update User Info
const updateUser = async (req, res) => {
  let { name, email, username, password, bio } = req.body;
  let { profilePic } = req.body;

  const userId = req.user._id;
  try {
    let user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (req.params.id !== userId.toString()) {
      return res
        .status(400)
        .json({ error: "You cannot update other user's profile" });
    }

    // Check if new username or email is already taken by another user
    if (username || email) {
      const targetUsername = username
        ? username.trim().toLowerCase()
        : user.username;
      const targetEmail = email ? email.trim().toLowerCase() : user.email;

      const existingUser = await User.findOne({
        _id: { $ne: userId },
        $or: [{ username: targetUsername }, { email: targetEmail }],
      });

      if (existingUser) {
        return res
          .status(400)
          .json({
            error: "Username or email is already taken by another user",
          });
      }
    }

    if (password) {
      if (password.length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters long" });
      }
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    if (profilePic && profilePic.startsWith("data:image")) {
      if (user.profilePic) {
        // delete previous image from cloudinary
        const publicId = user.profilePic.split("/").pop().split(".")[0];
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (e) {
          console.log("Error destroying old image:", e);
        }
      }
      const uploadedResponse = await cloudinary.uploader.upload(profilePic);
      profilePic = uploadedResponse.secure_url;
    }

    user.name = name || user.name;
    user.email = email ? email.trim().toLowerCase() : user.email;
    user.username = username ? username.trim().toLowerCase() : user.username;
    user.profilePic = profilePic || user.profilePic;
    user.bio = bio !== undefined ? bio : user.bio;

    user = await user.save();

    // Update username & profilePic in replies of posts also
    await Post.updateMany(
      { "replies.userId": userId },
      {
        $set: {
          "replies.$[elem].username": user.username,
          "replies.$[elem].userProfilePic": user.profilePic,
        },
      },
      { arrayFilters: [{ "elem.userId": userId }] },
    );

    // omit password from response
    user.password = undefined;

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in updateUser:", err.message);
  }
};

// Freeze Account
const freezeAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.isFrozen = true;
    await user.save();

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in freezeAccount:", err.message);
  }
};

// Search Users by username or name (partial matching, minimum 3 chars)
const searchUsers = async (req, res) => {
  const { query } = req.query;
  const userId = req.user._id;

  try {
    if (!query || query.trim().length < 3) {
      return res
        .status(400)
        .json({ error: "Search query must be at least 3 characters long" });
    }

    const users = await User.find({
      _id: { $ne: userId },
      $or: [
        { username: { $regex: query, $options: "i" } },
        { name: { $regex: query, $options: "i" } },
      ],
    })
      .select("name username profilePic")
      .limit(10);

    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in searchUsers:", err.message);
  }
};

// Get list of users the current user is following
const getFollowingList = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "following",
      "name username profilePic",
    );
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user.following);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getFollowingList:", err.message);
  }
};

// Get Suggested Users (randomly select up to 5 users excluding current user and people they follow)
const getSuggestedUsers = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get users that current user is following
    const currentUser = await User.findById(userId).select("following");
    if (!currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Exclude list: self + followed users
    const excludeUsers = [userId, ...currentUser.following];

    // MongoDB aggregate $sample to get random 5 users
    const suggestedUsers = await User.aggregate([
      {
        $match: {
          _id: {
            $nin: excludeUsers.map((id) => new mongoose.Types.ObjectId(id)),
          },
          isFrozen: { $ne: true }, // Exclude frozen accounts
        },
      },
      {
        $sample: { size: 5 },
      },
      {
        $project: {
          password: 0,
          email: 0,
          following: 0,
          followers: 0,
          isFrozen: 0,
          createdAt: 0,
          updatedAt: 0,
          __v: 0,
        },
      },
    ]);

    res.status(200).json(suggestedUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
    console.error("Error in getSuggestedUsers:", err.message);
  }
};

export {
  signupUser,
  loginUser,
  logoutUser,
  followUnfollowUser,
  updateUser,
  getUserProfile,
  freezeAccount,
  searchUsers,
  getFollowingList,
  getSuggestedUsers,
};
