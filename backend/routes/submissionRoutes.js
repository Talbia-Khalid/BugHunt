const express = require("express");
const mongoose = require("mongoose");
const Challenge = require("../models/Challenge");
const Submission = require("../models/Submission");
const { executeCode } = require("../services/judge0Service");

const router = express.Router();

// POST: Submit and evaluate a solution
router.post("/", async (req, res) => {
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
                input: test.input,
                expectedOutput,
                actualOutput,
                passed,
                error:
                    execution.stderr ||
                    execution.compile_output ||
                    (executionStatus !== 3
                        ? execution.status.description
                        : "") ||
                    execution.message ||
                    ""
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

        const earnedXP = allPassed ? challenge.points : 0;

        // Save submission
        const submission = await Submission.create({
            challenge: challenge._id,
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
