const mongoose = require("mongoose");
const submissionSchema = new mongoose.Schema(
  {
    challenge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
    },
    user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
   },

    code: {
      type: String,
      required: true,
    },

    status: {
      type: String,
       enum: [
        "Pending",
        "Accepted",
        "Wrong Answer",
        "Runtime Error",
        "Time Limit Exceeded",
        "Compilation Error"
    ],
      default: "Pending",
    },

    passedTests: {
      type: Number,
      default: 0,
    },

    totalTests: {
      type: Number,
      default: 0,
    },

    earnedXP: {
      type: Number,
      default: 0,
    },

    output: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Submission", submissionSchema);
