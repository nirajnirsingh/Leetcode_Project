const Problem = require("../models/problem");
const User = require("../models/user");
const { getlanguageById, submitBatch, submitToken } = require("../utils/problemUtility");

const JUDGE0_STATUS_MAP = {
  1: "In Queue",
  2: "Processing",
  3: "Accepted",
  4: "Wrong Answer",
  5: "Time Limit Exceeded",
  6: "Compilation Error",
  7: "Runtime Error (SIGSEGV)",
  8: "Runtime Error (SIGXFSZ)",
  9: "Runtime Error (SIGFPE)",
  10: "Runtime Error (SIGABRT)",
  11: "Runtime Error (NZEC)",
  12: "Runtime Error (Other)",
  13: "Internal Error",
  14: "Exec Format Error"
};

const createProblem = async (req, res) => {




  const { title, description, difficulties, tags,
    visibleTestCases, hiddenTestCases, startCode,
    referenceSolution, problemCreater } = req.body;


  // try{

  //   for(const {language, completeCode} of referenceSolution){

  //     //get language:
  //     const languageId = getlanguageById(language);


  //     //creating a submission array which we pass to judge0 so that it will 
  //     //run and verify, if the problem is correct or not.


  //     const submissions = visibleTestCases.map((testcase)=>({
  //         source_code: completeCode,
  //         language_id: languageId,
  //         stdin: testcase.input,
  //         expected_output: testcase.output
  //     }));



  //    const submitResult = await submitBatch(submissions);

  //     const resultToken  =  submitResult.map((value) => value.token );

  //     const testResult = await submitToken(resultToken);
  //    // console.log(testResult);

  //     for(const test of testResult){
  //       if(test.status_id != 3){
  //         return res.status(400).send("error occured at greater noida");
  //       }
  //     }
  //   }



  //   //// now we can store the problem in db
  //   await Problem.create({
  //     ...req.body,
  //     problemCreater: req.result._id
  //   });

  //   res.status(201).send("Problem saved successfully");
  // }
  // catch(err){
  //   res.status(400).send("err" + err);
  // }

  try {
    for (const { language, completeCode } of referenceSolution) {
      const languageId = getlanguageById(language);

      const submissions = visibleTestCases.map((testcase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));

      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value) => value.token);
      const testResult = await submitToken(resultToken);

      const decode = (base64) => Buffer.from(base64 || '', 'base64').toString('utf-8');

      for (const test of testResult) {
        if (test.status_id !== 3) {
          const statusDescription = JUDGE0_STATUS_MAP[test.status_id] || "Unknown Status";
          console.error(`VALIDATION FAILED: ${statusDescription}`, test);
          const errorDetails = {
            message: "The reference solution failed to pass the test cases.",
            status: {
              id: test.status_id,
              description: statusDescription
            },
            compile_output: decode(test.compile_output),
            stdout: decode(test.stdout),
            stderr: decode(test.stderr),
            token: test.token
          };
          return res.status(400).json(errorDetails);
        }
      }
    }

    await Problem.create({
      ...req.body,
      problemCreater: req.result._id
    });

    res.status(201).send("Problem saved successfully");

  } catch (err) {
    console.error("An unexpected error occurred in createProblem:", err);
    res.status(500).send("An internal server error occurred.");
  }
}


const updateProblem = async (req, res) => {

  const { id } = req.params;

  const { title, description, difficulties, tags,
    visibleTestCases, hiddenTestCases, startCode,
    referenceSolution, problemCreater } = req.body;

  try {

    if (!id) {
      return res.status(400).send("Missing Id Field");
    }

    const DsaProblem = await Problem.findById(id);

    if (!DsaProblem) {
      return res.status(400).send("Id is not present in server");
    }

  
   if(referenceSolution ){

    const testCasesForValidation = visibleTestCases || DsaProblem.visibleTestCases;
    for (const { language, completeCode } of referenceSolution) {
      const languageId = getlanguageById(language);

      const submissions = testCasesForValidation.map((testcase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));

      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value) => value.token);
      const testResult = await submitToken(resultToken);

      const decode = (base64) => Buffer.from(base64 || '', 'base64').toString('utf-8');

      for (const test of testResult) {
        if (test.status_id !== 3) {
          const statusDescription = JUDGE0_STATUS_MAP[test.status_id] || "Unknown Status";
          console.error(`VALIDATION FAILED: ${statusDescription}`, test);
          const errorDetails = {
            message: "The reference solution failed to pass the test cases.",
            status: {
              id: test.status_id,
              description: statusDescription
            },
            compile_output: decode(test.compile_output),
            stdout: decode(test.stdout),
            stderr: decode(test.stderr),
            token: test.token
          };
          return res.status(400).json(errorDetails);
        }
      }
    }
  }


    const newProblem = await Problem.findByIdAndUpdate(id, { ...req.body }, { runValidators: true, new: true });

    res.status(200).send(newProblem);

  } catch (err) {
    res.status(500).send("Error:" + err);
  }
}


const deleteProblem = async (req, res) => {

  const { id } = req.params;

  try {

    if (!id) {
      return res.status(400).send("Missing Id field");
    }

    const deletedProblem = await Problem.findByIdAndDelete(id);
    if (!deletedProblem) {
      return res.status(404).send("Problem is not Present");
    }

    res.status(200).send("Problem deleted successfully");

  } catch (err) {
    res.status(500).send("Error : " + err);
  }
};


const getProblemById = async (req, res) => {

  const { id } = req.params;

  try {

    if (!id) {
      return res.status(400).send("Missing Id field");
    }

    const obtainedProblem = await Problem.findById(id).select('title description difficulties visibleTestCases startCode referenceSolution');
    if (!obtainedProblem) {
      return res.status(404).send("Problem is not Present");
    }

    res.status(200).send(obtainedProblem);

  } catch (err) {
    res.status(500).send("Error : " + err);
  }

}

const getAllProblem = async (req, res) => {

  try {
    const obtainedProblem = await Problem.find({}).select('_id title  difficulties tags');
    if (!obtainedProblem) {
      return res.status(404).send("Problem is not Present");
    }

    res.status(200).send(obtainedProblem);

  } catch (err) {
    res.status(500).send("Error : " + err);
  }
}


const solvedAllProblemByUser = async(req, res)=>{

  try{
        const userId = req.result._id;

        const user = await User.findById(userId).populate({
          path: "problemSolved",
          select: "_id title difficulty tags"
        });

        res.status(200).send(user.problemSolved);
  }
  catch(err){
    res.status(500).send("Server Error");
  }
}
module.exports = { createProblem, updateProblem, deleteProblem, getProblemById, getAllProblem, solvedAllProblemByUser};