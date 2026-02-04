const User = require('../models/User.model')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const register = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json("All fields are required!")
        }

        const hashedpassword = await bcrypt.hash(password, 10);

        const user = new User({
            email,
            password: hashedpassword
        })
        await user.save()
        res.status(200).json("User is created with success!")
    } catch (error) {
        res.status(400).json({ message: "Erreur lors de la création de l'utilisateur" });
    }
}
const login = async (req, res) => {
    try {
        const { email, password } = req.body; 

        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Email and password are required" });
        }
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isUserPassValid = await bcrypt.compare(password, user.password);

        if (!isUserPassValid) {
            return res.status(401).json({ message: "Invalid password" });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
            expiresIn: "1d",
        });

        res
            .status(200)
            .json({
                userId: user._id,
                Name: user.Name,
                token,
                message: "User logged in successfully",
            });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = { register, login }