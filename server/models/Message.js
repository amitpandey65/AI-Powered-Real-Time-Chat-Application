const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  room:      { type: String, required: true },
  sender:    { type: String, required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  deleted:   { type: Boolean, default: false },
  isDM:      { type: Boolean, default: false },
  replyTo: {
    sender:  { type: String, default: null },
    content: { type: String, default: null },
  },
});

module.exports = mongoose.model("Message", MessageSchema);