const { Schema, model } = require('mongoose');
const bcrypt = require('bcryptjs');

const officialSchema = new Schema({
  name:           { type: String, required: true },
  email:          { type: String, required: true, unique: true, lowercase: true },
  password:       { type: String, required: true },
  role:           { type: String, enum: ['field_official'], default: 'field_official' },
  department:     { type: String },
  municipalityId: { type: Schema.Types.ObjectId, ref: 'Municipality' },
  stateName:      { type: String },
}, { timestamps: true });

officialSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

officialSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = model('Official', officialSchema);
