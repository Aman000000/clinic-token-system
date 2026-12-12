const express = require("express");
const Patient = require("../models/patient");
const Counter = require("../models/counter");
const router = express.Router();
const {
    authenticate,
    authorize
} = require("../middleware/authMiddleware");

const getTodayFilter = (now = new Date()) => {

    const istOffset = 5.5 * 60 * 60 * 1000;

    const today = new Date(now.getTime() + istOffset)
        .toISOString()
        .split("T")[0];

    const startOfDay = new Date(
        `${today}T00:00:00+05:30`
    );

    const endOfDay = new Date(
        startOfDay.getTime() + 24 * 60 * 60 * 1000
    );

    return {
        createdAt: {
            $gte: startOfDay,
            $lt: endOfDay
        }
    };

};

const generateToken = async (now) => {

    const today = new Date(
        now.getTime() + 5.5 * 60 * 60 * 1000
    ).toISOString().split("T")[0];

    const existingCounter = await Counter.findById(today);

    if (!existingCounter) {

        const lastPatient = await Patient.findOne(
            getTodayFilter(now)
        ).sort({ tokenNumber: -1 });

        try {

            await Counter.create({
                _id: today,
                sequence: lastPatient
                    ? lastPatient.tokenNumber
                    : 0
            });

        } catch (error) {

            if (error.code !== 11000) {
                throw error;
            }

        }
    }

    const counter = await Counter.findOneAndUpdate(

        { _id: today },

        { $inc: { sequence: 1 } },

        { returnDocument: "after" }

    );

    return counter.sequence;

};

// Register patient
router.post("/", authenticate, authorize("admin", "receptionist"), async (req, res) => {

    try {
        const { name, age, phone } = req.body;
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Valid patient name is required"
            });
        }

        const now = new Date();

        const tokenNumber = await generateToken(now);

        const patient = new Patient({

            name,
            age,
            phone,
            tokenNumber,
            createdAt: now

        });

        await patient.save();

        res.status(201).json(patient);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});

// Get all patients
router.get("/", authenticate, authorize("admin", "receptionist"), async (req, res) => {

    try {

        const patients = await Patient.find(
            getTodayFilter()
        ).sort({ tokenNumber: 1 });

        res.status(200).json(patients);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
});

// Update patient status
router.patch("/:id", authenticate, authorize("admin", "receptionist"), async (req, res) => {

    try {

        const { id } = req.params;
        const { status } = req.body;

        if (!["Waiting", "In Progress", "Completed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const patient = await Patient.findByIdAndUpdate(
            id,
            { status },
            { returnDocument: "after", runValidators: true }
        );

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        res.status(200).json(patient);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
});

// Delete patient
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {

    try {

        const { id } = req.params;

        const patient = await Patient.findByIdAndDelete(id);

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        res.status(200).json({
            message: "Patient deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
});

// Public token display API
// Public token display API
router.get("/display", async (req, res) => {

    try {

        const todayFilter = getTodayFilter();

        const currentPatient = await Patient.findOne({
            ...todayFilter,
            status: "In Progress"
        }).sort({ tokenNumber: 1 });

        const nextPatient = await Patient.findOne({
            ...todayFilter,
            status: "Waiting"
        }).sort({ tokenNumber: 1 });

        const waitingCount = await Patient.countDocuments({
            ...todayFilter,
            status: "Waiting"
        });

        res.status(200).json({

            currentToken: currentPatient
                ? currentPatient.tokenNumber
                : null,

            nextToken: nextPatient
                ? nextPatient.tokenNumber
                : null,

            waitingCount

        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch token details"
        });

    }
});

module.exports = router;