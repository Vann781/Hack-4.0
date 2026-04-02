const { Schema, model } = require('mongoose');
const bcrypt = require('bcryptjs');

const municipalitySchema = new Schema({
  name:      { type: String, required: true, unique: true },
  stateName: String,
  adminEmail:{ type: String },
  password:  { type: String },
  role:      { type: String, enum: ['municipality_admin','state_admin'],
               default: 'municipality_admin' },
}, { timestamps: true });

municipalitySchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

municipalitySchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = model('Municipality', municipalitySchema);
