const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const userMiddleware = async (req, res, next) =>{

  try{

    const {token} = req.cookies;

    if(!token)
      throw new Error("Token is not present");
    
    const payload = jwt.verify(token, process.env.SECRET_KEY);

    const {_id} = payload;

    if(!_id)
      throw new Error("Invalid token");


    const result = await User.findById(_id);
   

    if(!result)
      throw new Error("user does'nt exist");

    const IsBlocked = await redisClient.exists(`token:${token}`);

    if(IsBlocked)
      throw new Error("Token expired");
      
      
    req.result = result;
    next();

  }catch(err){


    console.log("--- MIDDLEWARE FAILED ---");
    console.log("The exact error caught is:", err.message);
    console.log("-------------------------");

   res.status(500).send("Server error: " + err);

  }
}

module.exports =  userMiddleware;


