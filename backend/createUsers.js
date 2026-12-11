require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/user");

const createUsers = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        await User.init();

        const users = [
            {
                name: "Admin",
                email: "admin@clinic.com",
                password: process.env.ADMIN_PASSWORD,
                role: "admin"
            },
            {
                name: "Receptionist",
                email: "receptionist@clinic.com",
                password: process.env.RECEPTIONIST_PASSWORD,
                role: "receptionist"
            }
        ];

        for (const user of users) {

            if (
                !user.password ||
                user.password.length < 12 ||
                Buffer.byteLength(user.password) > 72
            ) {
                throw new Error("Invalid account password");
            }

            const existingUser = await User.findOne({
                email: user.email
            });

            if (!existingUser) {

                const hashedPassword = await bcrypt.hash(
                    user.password, 12
                );

                await User.create({
                    ...user,
                    password: hashedPassword
                });

                console.log(`${user.role} created successfully`);

            } else {

                console.log(`${user.role} already exists`);

            }
        }

    } catch (error) {

        console.log(error.message);

    } finally {

        await mongoose.disconnect();

    }
};

createUsers();