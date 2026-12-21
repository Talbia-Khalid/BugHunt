const express = require("express");
const mongoose = require("mongoose");
const Challenge = require("../models/Challenge");
const Submission = require("../models/Submission");
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");
const { executeCode } = require("../services/judge0Service");
const router = express.Router();


// GET: Fetch all submissions (optional challenge filter)
router.get("/", authMiddleware, async (req, res) => {
    try {
        const { challengeId } = req.query;
        const filter = {
          user: req.user.userId
       };
        if (challengeId) {
            if (!mongoose.Types.ObjectId.isValid(challengeId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid challenge ID."
                });
            }

            filter.challenge = challengeId;
        }

        const submissions = await Submission.find(filter)
            .populate("challenge", "title difficulty points")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: submissions.length,
            submissions
        });

    } catch (error) {
        console.error("Fetch Submissions Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch submissions.",
            error: error.message
        });
    }
});

// GET: Fetch a single submission by ID
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid submission ID."
            });
        }

        const submission = await Submission.findOne({
        _id: id,
       user: req.user.userId
      }).populate("challenge", "title difficulty points");

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found."
            });
        }

        return res.status(200).json({
            success: true,
            submission
        });

    } catch (error) {
        console.error("Fetch Single Submission Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch submission.",
            error: error.message
        });
    }
});
// POST: Submit and evaluate a solution
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { challengeId, code } = req.body;

        // Validate request
        if (!challengeId || !code || !code.trim()) {
            return res.status(400).json({
                success: false,
                message: "Challenge ID and code are required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(challengeId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid challenge ID."
            });
        }

        // Find challenge
        const challenge = await Challenge.findById(challengeId);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found."
            });
        }

        const results = [];
        let passedTests = 0;
        let executionStatus = null;

        // Run every test case
        for (const test of challenge.testCases) {
            const completeCode = `${code}\n${test.testCode}`;
            const execution = await executeCode(completeCode);

            executionStatus = execution.status.id;

            const actualOutput = (execution.stdout || "").trim();
            const expectedOutput = (test.expectedOutput || "").trim();

            const passed =
                executionStatus === 3 &&
                actualOutput === expectedOutput;

            if (passed) {
                passedTests++;
            }

         results.push({
    input: test.isHidden ? null : test.input,
    isHidden: test.isHidden || false,
    expectedOutput: test.isHidden ? null : expectedOutput,
    actualOutput: test.isHidden ? null : actualOutput,
    passed,
    error: test.isHidden
    ? null
    : (
        execution.stderr ||
        execution.compile_output ||
        (executionStatus !== 3
            ? execution.status.description
            : "") ||
        execution.message ||
        ""
    )
});

            // Stop if execution fails or times out
            if (executionStatus !== 3) {
                break;
            }
        }

        const allPassed =
            passedTests === challenge.testCases.length &&
            executionStatus === 3;

        // Determine final submission status
        let status = "Wrong Answer";

        if (allPassed) {
            status = "Accepted";
        } else if (executionStatus === 5) {
            status = "Time Limit Exceeded";
        } else if (executionStatus === 6) {
            status = "Compilation Error";
        } else if (
            executionStatus >= 7 &&
            executionStatus <= 12
        ) {
            status = "Runtime Error";
        } else if (executionStatus === 14) {
            status = "Runtime Error";
        }

          // Award XP only once per challenge per user
        let earnedXP = 0;
        if (allPassed) {
        const user = await User.findById(req.user.userId);
        if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found."
        });
    }

    const alreadySolved = user.solvedChallenges.some(
        id => id.toString() === challenge._id.toString()
    );

    if (!alreadySolved) {
        user.totalXP += challenge.points;
        user.solvedChallenges.push(challenge._id);

        await user.save();

        earnedXP = challenge.points;
    }
  }
        // Save submission
       const submission = await Submission.create({
        challenge: challenge._id,
        user: req.user.userId,
        code,
        status,
         passedTests,
        totalTests: challenge.testCases.length,
        earnedXP,
        output: JSON.stringify(results)
     });

        return res.status(201).json({
            success: true,
            message: allPassed
                ? "Congratulations! All tests passed."
                : "Some tests failed. Try again!",
            submission,
            results
        });

    } catch (error) {
        console.error("Submission Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process submission.",
            error: error.message
        });
    }
});
module.exports = router;
