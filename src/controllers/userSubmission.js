const Submission = require("../models/submission");
const Problem = require("../models/problem");
const { getlanguageById, submitBatch, submitToken } = require("../utils/problemUtility");

const submitCode = async (req, res)=>{

  try {
    const userId = req.result._id;
    const problemId = req.params.id;

    const {code, language} = req.body;


    console.log("j" +userId);
    console.log(problemId);


    if(!userId || !code || !problemId || !language)
      return res.status(400).send("some field are missing");

    const problem = await Problem.findById(problemId);

    const submittedResult = await Submission.create({
      userId,
      problemId,
      code,
      language,
      testCasesPassed:0,
      status:'pending',
      testCasesTotal: problem.hiddenTestCases.length
    })

    //////submit code to judgeware

    const  languageId = getlanguageById(language);

    const submissions = problem.hiddenTestCases.map((testcase) => ({
        source_code: code,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));

      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value)=> value.token);

      const testResult = await submitToken(resultToken);

      ////update submission after judge0 call 

      let testCasesPassed = 0;
      let runtime = 0;
      let memory = 0;
      let status = 'accepted';
      let errorMessage = '';

      for (const test of testResult) {
        
        if(test.status_id == 3){
          testCasesPassed++;
          runtime += parseFloat(test.time);
          memory  = Math.max(memory, test.memory);

        }else{
          if(test.status_id == 4){
            status = 'error';
            errorMessage = test.stderr;
          }else{
              status = 'wrong';
              errorMessage = test.stderr;
          }
        }
      }

      ///  store the result in database

      submittedResult.status = status;
      submittedResult.testCasesPassed = testCasesPassed;
      submittedResult.errorMessage = errorMessage;
      submittedResult.runtime = runtime;
      submittedResult.memory = memory;


      await submittedResult.save();

      ///// ProblemId ko insert karenge userSchema ke problemSolved mein if it is not present there

      if(!req.result.problemSolved.includes(problemId)){
        req.result.problemSolved.push(problemId);
        await req.result.save();
      }
  
      res.status(201).send(submittedResult);

  } catch (err) {
    res.status(500).send("Internal errorrrrrrr : " +err);
  }
};


const runCode = async (req,res) => {
   try {
    const userId = req.result._id;
    const problemId = req.params.id;

    const {code, language} = req.body;


    console.log("j" +userId);
    console.log(problemId);


    if(!userId || !code || !problemId || !language)
      return res.status(400).send("some field are missing");

    const problem = await Problem.findById(problemId);

    

    //////submit code to judgeware

    const  languageId = getlanguageById(language);

    const submissions = problem.visibleTestCases.map((testcase) => ({
        source_code: code,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));

      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value)=> value.token);

      const testResult = await submitToken(resultToken);
  
      res.status(201).send(testResult);

  } catch (err) {
    res.status(500).send("Internal errorrrrrrr : " +err);
  }
}


module.exports = {submitCode,runCode};




