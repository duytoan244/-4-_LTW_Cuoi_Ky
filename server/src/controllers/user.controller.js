import User from '../models/User.model.js';

export const getTenants = async (req, res, next) => {
  try {
    const tenants = await User.find({ role: 'tenant' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.status(200).json({ data: tenants });
  } catch (err) {
    next(err);
  }
};