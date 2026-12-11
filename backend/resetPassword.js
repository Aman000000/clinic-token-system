require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/user");

const resetPassword = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        const password = process.env.RECEPTIONIST_PASSWORD;

        if (!password || password.length < 12 ||
            Buffer.byteLength(password) > 72) {
            throw new Error("Invalid new password");
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.findOneAndUpdate(
            {
                email: "receptionist@clinic.com",
                role: "receptionist"
            },
            {
                password: hashedPassword
            },
            { returnDocument: "after" }
        );

        if (!user) {
            console.log("Receptionist not found");
            return;
        }

        console.log("Password reset successfully");

    } catch (error) {

        console.log(error.message);

    } finally {

        await mongoose.disconnect();

    }
};

resetPassword();