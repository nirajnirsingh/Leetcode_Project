const express = require('express');
const submitRouter = express.Router();
const userMiddleware = require('../middleware/userMiddleware');
const submitCode = require('../controllers/userSubmission');

submitRouter.post('/:id', userMiddleware, submitCode);



module.exports = submitRouter;