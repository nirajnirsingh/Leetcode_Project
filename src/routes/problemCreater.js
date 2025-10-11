const express = require('express');
const problemRouter = express.Router();
const adminMiddleware = require('../middleware/adminMiddleware');
const userMiddleware = require('../middleware/userMiddleware')
const { createProblem, updateProblem, deleteProblem, getProblemById, getAllProblem,solvedAllProblemByUser} = require("../controllers/userProblem")




//Create Problem
  problemRouter.post("/create", adminMiddleware , createProblem);  // require admin access

//update
  problemRouter.put('/update/:id', adminMiddleware , updateProblem);    // require admin access

//delete
  problemRouter.delete('/delete/:id', adminMiddleware , deleteProblem);   // require admin access



//fetch
  problemRouter.get("/problemById/:id", userMiddleware, getProblemById);
  problemRouter.get('/getAllProblem', userMiddleware, getAllProblem);


//filter using tag

//  problemRouterouter.get('/problems', getFilteredProblems);


//solved Problem by user
  problemRouter.get('/problemSolvedByUser', userMiddleware, solvedAllProblemByUser);





  module.exports = problemRouter;
