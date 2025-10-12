const express = require('express')
const app = express();
require('dotenv').config(); 
const main = require('./config/db');
const cookieParser = require('cookie-parser');
const authRouter = require('./routes/userAuthentication');
const redisClient = require('./config/redis');

const problemRouter = require("./routes/problemCreater");
const submitRouter = require('./routes/submit')

app.use(express.json());
app.use(cookieParser());

app.use('/user', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submitRouter);

const InitalizeConnection = async ()=>{

    try{

      await Promise.all([main(), redisClient.connect()]);
      console.log("mongodb and redis connected parrallely");

      app.listen(process.env.PORT, ()=>{
        console.log('server listening at PORT '+ process.env.PORT);
      })
      
    }
    catch(err){
      console.log("Error Occured:" +err);
    }
}

InitalizeConnection();



