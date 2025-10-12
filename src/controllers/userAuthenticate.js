const redisClient = require("../config/redis");
const User = require("../models/user")
const validate = require("../utils/validator");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
require('dotenv').config();
const Submission = require('../models/submission');



const register = async (req, res) => {

  try {

    //validate the data
    validate(req.body);

    const { firstName, emailId, password } = req.body;

    req.body.password = await bcrypt.hash(password, 10);
    req.body.role = 'user';

    const user = await User.create(req.body);

    //token creation

    const token = jwt.sign({ _id: user._id, emailId: emailId, role: 'user' }, process.env.SECRET_KEY, { expiresIn: 3600 });
    res.cookie('token', token, { maxAge: 60 * 60 * 1000 });


    res.status(201).send("user created Successfully");
  }
  catch (err) {
    res.status(400).send("Error:" + err);
  }
}

const login = async (req, res) => {

  try {

    const { emailId, password } = req.body;

    if (!emailId)
      throw new Error("Invalid login credential");

    if (!password)
      throw new Error("Invalid login credential");

    const user = await User.findOne({ emailId });

    const match = await bcrypt.compare(password, user.password);

    if (!match)
      throw new Error("Invalid login credential");

    const token = jwt.sign({ _id: user._id, emailId: emailId, role: user.role }, process.env.SECRET_KEY, { expiresIn: 3600 });
    res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
    res.status(200).send("Logged in Sussessfully");
  }
  catch (err) {
    res.status(401).send("Error:" + err)
  }
}

const logout = async (req, res) => {

  try {

    //validate the token has been done by usermiddleware

    const { token } = req.cookies;
    const payload = jwt.decode(token);



    //add token after validation of token

    await redisClient.set(`token:${token}`, 'Blocked');
    await redisClient.expireAt(`token:${token}`, payload.exp);

    //clear cookies

    res.cookie("token", null, { expires: new Date(Date.now()) });
    res.send("logged out Successfully");

  } catch (err) {
    res.status(503).send("Error :" + err)
  }
}

const adminRegister = async (req, res) => {
  try {

    //validate the data
    validate(req.body);

    const { firstName, emailId, password } = req.body;

    req.body.password = await bcrypt.hash(password, 10);
    req.body.role = 'admin';

    const user = await User.create(req.body);

    //token creation

    const token = jwt.sign({ _id: user._id, emailId: emailId, role: 'user' }, process.env.SECRET_KEY, { expiresIn: 3600 });
    res.cookie('token', token, { maxAge: 60 * 60 * 1000 });


    res.status(201).send("user created Successfully");
  }
  catch (err) {
    res.status(400).send("Error:" + err);
  }

}

const deleteProfile = async (req, res) => {
  

  try {

   const userId  = req.result._id;
    
   await User.findByIdAndDelete(userId);
   await Submission.deleteMany({userId});

    res.status(201).send("deleted Successfully");


  } catch (error) {
    res.status(404).send("errorrrrr : "+ error);
  }
}

module.exports = { register, login, logout, adminRegister, deleteProfile};