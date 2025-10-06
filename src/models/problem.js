const mongoose = require('mongoose');
const { Schema } = mongoose;

const problemSchema = new Schema({

  title: {
    type: String,
    required: true
  },

  discription: {
    type: String,
    required: true
  },

  difficulties: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },

  tags: {
    type: String,
    enum: ['array', 'linkedlist', 'graph', 'dp'],
  },

  visibleTestCases: [{
    input: {
      type: String,
      required: true
    },
    output: {
      type: String,
      required: true
    },
    explanation: {
      type: String,
      required: true
    }
  }],
  
  hiddenTestCases: [{
    input: {
      type: String,
      required: true
    },
    output: {
      type: String,
      required: true
    }
  }],

  startCode: [
    {
      language: {
        type: String,
        required: true
      },
      initialCode: {
        type: String,
        required: true
      }
    }
  ],

  // referenceSolution: [
  //   {
  //     language: {
  //       type: String,
  //       required: true
  //     },

  //     completeCode: {
  //       type: String,
  //       required: true
  //     }
  //   }
  // ],
  referenceSolution: {
  type: [
    {
      language: {
        type: String,
        required: true
      },
      completeCode: {
        type: String,
        required: true
      }
    }
  ],
  default: [] // <-- Ensures the field is always an empty, iterable array
},

  problemCreater: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true
  }

});


const Problem = mongoose.model('problem', problemSchema);

module.exports = Problem;