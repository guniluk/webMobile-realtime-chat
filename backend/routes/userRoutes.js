import express from 'express';
import {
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
} from '../controllers/userController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/signup', signupUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/following', protectRoute, getFollowingList);
router.get('/suggested', protectRoute, getSuggestedUsers);
router.get('/search', protectRoute, searchUsers);
router.get('/profile/:query', getUserProfile);
router.put('/follow/:id', protectRoute, followUnfollowUser);
router.put('/update/:id', protectRoute, updateUser);
router.put('/freeze', protectRoute, freezeAccount);

export default router;
