const express = require("express");
const router = express.Router();
const Challenge = require("../models/Challenge");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// GET ALL CHALLENGES
router.get("/", async (req, res) => {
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
            message: error.message
        });
    }
});

// GET SINGLE CHALLENGE
router.get("/:id", async (req, res) => {
    try {
        const challenge = await Challenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({
                success: false,
                message: "Challenge not found"
            });
        }

        res.status(200).json({
            success: true,
            challenge
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid challenge ID"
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
