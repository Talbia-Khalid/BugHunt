require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Challenge = require("./models/Challenge");
const challenges = require("./data/challenges");

const seedDatabase = async () => {
    try {
        await connectDB();

        for (const challenge of challenges) {
            await Challenge.findOneAndUpdate(
                { title: challenge.title },
                challenge,
                {
                    returnDocument: "after",
                    upsert: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );
        }

        console.log("Challenges updated successfully!");

        await mongoose.connection.close();
        process.exit(0);

    } catch (error) {
        console.error("Seeding failed:", error);
        await mongoose.connection.close();
        process.exit(1);
    }
};
seedDatabase();
