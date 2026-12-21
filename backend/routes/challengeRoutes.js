const express = require("express");
const router = express.Router();
const Challenge = require("../models/Challenge");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const sanitizeChallenge = (challenge) => {
    const data = challenge.toObject();

    data.testCases = data.testCases.map((test) => ({
        _id: test._id,
        isHidden: test.isHidden || false,
        input: test.isHidden ? null : test.input,
        expectedOutput: test.isHidden ? null : test.expectedOutput
    }));

    return data;
};

// GET ALL CHALLENGES - PUBLIC
router.get("/", async (req, res) => {
    try {
        const challenges = await Challenge.find();

        res.status(200).json({
            success: true,
            count: challenges.length,
            challenges: challenges.map(sanitizeChallenge)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch challenges."
        });
    }
});

// GET SINGLE CHALLENGE - PUBLIC
router.get("/:id", async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found."
            });
        }

        res.status(200).json({
            success: true,
            challenge: sanitizeChallenge(challenge)
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid challenge ID."
        });
    }
});

// ADMIN - GET ALL CHALLENGES WITH HIDDEN TEST CASES
router.get("/admin/all", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const challenges = await Challenge.find();

        res.status(200).json({
            success: true,
            count: challenges.length,
            challenges
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch admin challenges."
        });
    }
});

// ADMIN - GET SINGLE CHALLENGE WITH HIDDEN TEST CASES
router.get("/admin/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found."
            });
        }

        res.status(200).json({
            success: true,
            challenge
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid challenge ID."
        });
    }
});

// POST - CREATE NEW CHALLENGE
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const newChallenge = await Challenge.create(req.body);
        res.status(201).json({
            success: true,
            message: "Challenge created successfully",
            challenge: newChallenge
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// PUT - UPDATE CHALLENGE
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const updatedChallenge = await Challenge.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedChallenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Challenge updated successfully",
            challenge: updatedChallenge
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE - REMOVE CHALLENGE
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const deletedChallenge = await Challenge.findByIdAndDelete(
            req.params.id
        );

        if (!deletedChallenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Challenge deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid challenge ID"
        });
    }
});
module.exports = router;
