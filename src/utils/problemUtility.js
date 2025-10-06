
const axios = require('axios');
 require('dotenv').config();

const getlanguageById = (lang) => {

  const language = {
    "c++": 54,
    "java": 62,
    "c" : 50,
    
  }

  return language[lang.toLowerCase()];
}

const submitBatch = async (submissions) => {

  ////

  const options = {
    method: 'POST',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      base64_encoded: 'false'
    },
    headers: {
      'x-rapidapi-key': process.env.RAPID_API_KEY,
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    data: {
      submissions
    }
  };

  // async function fetchData() {
  //   try {
  //     const response = await axios.request(options);
  //     return response.data;
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }

  // return await fetchData();

   try {
    const response = await axios.request(options);
  
    return response.data;

  } catch (error) {
    console.error("Error submitting batch to Judge0:", error);
    throw error;
  }

}

const waiting = (timer) => {
  return new Promise(resolve => setTimeout(resolve, timer));
};


const submitToken = async (resultToken) => {


  const options = {
    method: 'GET',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      tokens: resultToken.join(","),
      base64_encoded: 'true',
      fields: '*'
    },
    headers: {
      'x-rapidapi-key': process.env.RAPID_API_KEY,
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error(error);
    }
  }
  // while (true) {


  //   const result = await fetchData();

  //   const IsResultObtained = result.submissions.every((r) => r.status_id > 2);

  //   if (IsResultObtained)
  //     return result.submissions;

  //   await waiting(1000);
  // }


  ///////////////////////////chatgpt
  while (true) {
    //console.log("Polling for results...");
    try {
      const response = await axios.request(options);
      const submissions = response.data.submissions;

      // Check if every submission is finished (status > 2 means not "In Queue" or "Processing")
      const isFinished = submissions.every((s) => s.status_id > 2);

      if (isFinished) {
        //console.log("All submissions processed.");
        return submissions; // Exit the loop and return results
      }
    } catch (error) {
      console.error("Error fetching submission tokens:", error.response ? error.response.data : error.message);
      throw error; // Stop polling on error
    }

    // Wait for 2 seconds before polling again to avoid rate-limiting
    await waiting(2000);
  }

}

module.exports = { getlanguageById, submitBatch, submitToken };

