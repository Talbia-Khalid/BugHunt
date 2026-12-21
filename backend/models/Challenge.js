const mongoose = require("mongoose");

const challengeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            required: true
        },
        category: {
            type: String,
            required: true
        },
        language: {
            type: String,
            default: "javascript"
        },
        starterCode: {
            type: String,
            required: true
        },
       
      testCases: [
       {
        input: String,
        testCode: {
            type: String,
            required: true
        },
        expectedOutput: String,
        isHidden: {
            type: Boolean,
            default: false
         }
       }
     ],
        points: {
            type: Number,
            default: 100
        }
    },
    { timestamps: true }
);
module.exports = mongoose.model("Challenge", challengeSchema);