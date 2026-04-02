const jwt          = require('jsonwebtoken');
const User         = require('../models/User');
const Official     = require('../models/Official');
const Municipality = require('../models/Municipality');

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password });
    const token = signToken({ id: user._id, role: 'citizen', email });
    res.status(201).json({ token, name: user.name, role: 'citizen' });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    let user = await User.findOne({ email });
    if (user && await user.comparePassword(password)) {
      const token = signToken({ id: user._id, role: 'citizen', email });
      return res.json({ token, name: user.name, role: 'citizen' });
    }

    let official = await Official.findOne({ email });
    if (official && await official.comparePassword(password)) {
      const token = signToken({
        id: official._id, role: 'field_official', email,
        municipalityId: official.municipalityId,
        department: official.department
      });
      return res.json({ token, name: official.name, role: 'field_official' });
    }

    let muni = await Municipality.findOne({ adminEmail: email });
    if (muni && await muni.comparePassword(password)) {
      const token = signToken({
        id: muni._id, role: muni.role, email,
        municipalityName: muni.name,
        stateName: muni.stateName
      });
      return res.json({ token, name: muni.name, role: muni.role });
    }

    return res.status(401).json({ message: 'Invalid credentials' });
  } catch (err) { next(err); }
};
