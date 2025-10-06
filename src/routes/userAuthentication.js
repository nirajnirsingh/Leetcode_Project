const express = require('express');
const authRouter = express.Router();
const  userMiddleware  = require('../middleware/userMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {register, login, logout, adminRegister} = require("../controllers/userAuthenticate")


//Register
  authRouter.post('/register', register);

//login
  authRouter.post('/login', login);

//logout
  authRouter.post('/logout', userMiddleware, logout);

//admin
 authRouter.post('/admin/register', adminMiddleware , adminRegister);

//GetProperties
 // authRouter.get('getProfile',getProfile);




module.exports = authRouter;
