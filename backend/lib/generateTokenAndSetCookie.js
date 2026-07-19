import jwt from 'jsonwebtoken';

const generateTokenAndSetCookie = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

  res.cookie('jwt', token, {
    httpOnly: true, // prevent XSS attacks cross-site scripting attacks
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: 'strict', // CSRF attacks protection
    secure: process.env.NODE_ENV === 'production',
  });

  return token;
};

export default generateTokenAndSetCookie;
