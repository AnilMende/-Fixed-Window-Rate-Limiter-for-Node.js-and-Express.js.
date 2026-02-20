
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import validator from 'validator';

import User from '../models/userModel.js';

//to generate access token
function generateAccessToken (user){

    return jwt.sign(
        {
            id : user._id
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn : process.env.ACCESS_TOKEN_EXPIRY
        }
    )

}

//to generate refresh token
function generateRefreshToken (user){

    return jwt.sign(
        {
            id : user._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn : process.env.REFRESH_TOKEN_EXPIRY
        }
    )

}

//to handle user registration
export const handleRegister = async (req,res) => {

    try {

        const { username, email , password } = req.body;

        if(!username || !email || !password){
            return res.status(400).json("All fields are required");
        }

        //validating the email
        if(!validator.isEmail(email)){
            return res.status(400).json("Invalid email");
        }

        //check if the user exists with email or username
        const exists = await User.findOne({ $or : [{ username, email }]});

        if(exists){
            return res.status(409).json("User already exists");
        }

        //store the hash of the password in db
        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);


        //create a user
        const user = await User.create({ username, email : email.toLowerCase(), password : hashedPassword});

        //generate accessToken and refreshToken 
        const accessToken = generateAccessToken(user);
        
        const refreshToken = generateRefreshToken(user);

        //removing the password and refreshToken
        const createdUser = await User.findById(user._id).select("-password -refreshToken");

        return res
        .cookie("accessToken", accessToken, {
            httpOnly : true,
            secure : true,
            maxAge : 7 * 24 * 60 * 60 * 1000
        })
        .status(200)
        .json(
            {createdUser, accessToken, refreshToken},
            "Registration Successful"
        );

        
    } catch (error) {
        console.log(error);
    }
}

//TO handle user login
export const handleLogin = async (req, res) => {

    try {

        const { email , password } = req.body;

        if(!email || !password){
            return res.status(400).json("Email and password required")
        }

        const user = await User.findOne({ email : email.toLowerCase()});

        if(!user){
            return res.status(400).json("Invalid credentials");
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if(!isPasswordCorrect){
            return res.status(400).json("Invalid credentials");
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave : true });

        return res
        .cookie("accessToken", accessToken, {
            httpOnly : true,
            secure : true,
            maxAge : 7 * 24 * 60 * 60 * 1000
        })
        .status(200)
        .json({accessToken}, "Login Successful")
        
    } catch (error) {
        console.log(error);
    }
}


