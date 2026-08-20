export const SUBJECTS = {
  automata: {
    id: "automata",
    name: "AUTOMATA REALM",
    quest: "Repair the Lost Automaton",
    playable: true,
  },
  java: {
    id: "java",
    name: "JAVA CITY",
    quest: "Repair the Broken Program",
    playable: true,
  },
};

export const orbs = {
  automata: [
    { id: "state", title: "STATE", body: "A state is the current condition of an automaton — a snapshot of where the machine is during computation.", idea: "Think of each state as a room. Reading a symbol is walking through a labeled door." },
    { id: "alphabet", title: "ALPHABET (Σ)", body: "The alphabet is the finite set of legal input symbols. Nothing outside Σ can be read.", idea: "If Σ = {0,1}, the machine cannot even look at the letter a." },
    { id: "transition", title: "TRANSITION (δ)", body: "The transition function says: from this state, on this symbol, go to that next state.", idea: "δ is the rulebook of arrows on a state diagram." },
    { id: "initial", title: "INITIAL STATE (q0)", body: "Computation always begins at the unique start state, usually drawn with an incoming arrow.", idea: "Before any symbol is read, you are standing on q0." },
    { id: "final", title: "FINAL STATE (F)", body: "If the machine finishes in a final/accepting state, the string is accepted.", idea: "Final states are double circles — the 'yes' rooms." },
    { id: "dfa", title: "DFA", body: "A Deterministic Finite Automaton has exactly one next state for every (state, symbol) pair.", idea: "No guessing, no forks — one arrow per symbol." },
    { id: "nfa", title: "NFA", body: "A Nondeterministic Finite Automaton may have zero, one, or many next states, including ε-moves.", idea: "NFAs can try several paths at once. They still only accept regular languages." },
    { id: "epsilon", title: "ε-TRANSITION", body: "An epsilon transition moves between states without consuming an input symbol.", idea: "It is a free teleport — allowed in NFAs, never in DFAs." },
  ],
  java: [
    { id: "class", title: "class", body: "A class is a blueprint: fields (data) plus methods (behavior) that objects will share.", idea: "Write the recipe first, then cook instances with new." },
    { id: "object", title: "object", body: "An object is a live instance of a class sitting in memory with its own field values.", idea: "One class, many objects — like many students from one Student template." },
    { id: "newkw", title: "new", body: "new allocates heap memory and calls a constructor to create an object.", idea: "No new → no object. You only have a class name." },
    { id: "ifkw", title: "if", body: "if runs a block only when a boolean condition is true. else covers the other branch.", idea: "Decisions, not repetition." },
    { id: "forkw", title: "for", body: "for is a counted loop: init, condition, update. Ideal when you know how many times to repeat.", idea: "for (int i = 0; i < n; i++) is the classic pattern." },
    { id: "whilekw", title: "while", body: "while repeats as long as its condition stays true. The count does not have to be known in advance.", idea: "Check first, then body. If the condition starts false, the body never runs." },
    { id: "method", title: "method", body: "A method is a named block of code that belongs to a class and can be called with arguments.", idea: "Methods do work. Fields store state." },
    { id: "boolean", title: "boolean", body: "boolean stores only true or false. Conditions in if/while/for must be boolean.", idea: "Java does not treat 1 as true (unlike C)." },
  ],
};

export const quizzes = {
  automata: [
    {
      id: "q1",
      kicker: "CHECKPOINT 01",
      question: "Which component defines how an automaton moves between states?",
      options: ["Alphabet Σ", "Transition function δ", "Final state F"],
      correct: 1,
      explain: "δ maps (state, symbol) → next state. Σ is the input set; F only decides acceptance.",
    },
    {
      id: "q2",
      kicker: "CHECKPOINT 02",
      question: "Where does a DFA begin reading an input string?",
      options: ["Any final state", "The initial state q0", "A random state"],
      correct: 1,
      explain: "Every run starts at the unique initial state before the first symbol is consumed.",
    },
    {
      id: "q3",
      kicker: "CHECKPOINT 03",
      question: "If Σ = {0, 1}, which string is a legal input?",
      options: ["0a1", "101", "2"],
      correct: 1,
      explain: "Only symbols from Σ are allowed. 101 uses 0 and 1; a and 2 are illegal.",
    },
    {
      id: "q4",
      kicker: "DFA BRIDGE",
      question: "From one DFA state, on one symbol, how many next states are allowed?",
      options: ["Zero or more", "Exactly one", "Always two"],
      correct: 1,
      explain: "Deterministic means δ is a total function: one successor per (state, symbol).",
    },
  ],
  java: [
    {
      id: "j1",
      kicker: "CHECKPOINT 01",
      question: "Which keyword actually creates an object in Java?",
      options: ["class", "new", "object"],
      correct: 1,
      explain: "new ClassName() constructs an instance. class declares a type; object is not a creation keyword.",
    },
    {
      id: "j2",
      kicker: "CHECKPOINT 02",
      question: "Which construct repeats a block a known number of times?",
      options: ["if", "for", "class"],
      correct: 1,
      explain: "for is counted iteration. if is a branch. class is a type declaration.",
    },
    {
      id: "j3",
      kicker: "CHECKPOINT 03",
      question: "Which statement correctly declares an integer variable?",
      options: ["int n = 0;", "integer n;", "n := 0"],
      correct: 0,
      explain: "Java needs a real type name: int n = 0;  integer and := are not Java.",
    },
    {
      id: "j4",
      kicker: "OOP GATE",
      question: "What is a class best described as?",
      options: ["A running program", "A blueprint for objects", "A single number"],
      correct: 1,
      explain: "A class describes fields and methods. Objects are the live copies made with new.",
    },
  ],
};

export const hazards = {
  automata: [
    { id: "dead", kind: "wrongTransition", title: "Wrong Transition", body: "Dead-end arrow — no legal δ for this symbol. Switch lane." },
    { id: "block", kind: "invalidState", title: "Invalid State", body: "Unreachable state blocking this lane. Jump or change lane." },
  ],
  java: [
    { id: "syntax", kind: "syntaxError", title: "Syntax Error", body: "This statement would not compile. Take a valid lane." },
    { id: "null", kind: "nullRef", title: "Null Path", body: "This reference was never created with new. Switch lanes." },
  ],
};

export const codeStation = {
  snippet: `for (int i = 0; i < 5; i++) {
    _________
}`,
  choices: [
    { text: "System.out.println(i);", correct: true },
    { text: "i++;", correct: false, explain: "The header already does i++. Extra i++ skips values: 0, 2, 4…" },
    { text: "return i;", correct: false, explain: "return leaves the method on the first iteration." },
  ],
};

export const cores = {
  automata: {
    kicker: "THE STATE CORE",
    title: "Prove you can repair the automaton",
    questions: [
      {
        q: "A DFA, on a given symbol from a state, has how many next states?",
        choices: ["Exactly one", "Zero or more", "Always two"],
        correct: 0,
        explain: "Deterministic: one next state per (state, symbol).",
      },
      {
        q: "If a DFA finishes in a non-accepting state, the string is…",
        choices: ["Accepted", "Rejected", "Undecidable"],
        correct: 1,
        explain: "Accept only if the last state is in F after the whole input.",
      },
      {
        q: "q0 typically denotes…",
        choices: ["Any final state", "The initial state", "The alphabet"],
        correct: 1,
        explain: "q0 is the conventional name of the start state.",
      },
      {
        q: "Which machine may use ε-transitions?",
        choices: ["DFA only", "NFA", "Neither"],
        correct: 1,
        explain: "Epsilon moves skip input and exist in NFAs, not DFAs.",
      },
    ],
  },
  java: {
    kicker: "THE LOGIC CORE",
    title: "Variables · Loops · OOP",
    questions: [
      {
        q: "Which type stores a whole number?",
        choices: ["int", "boolean", "String"],
        correct: 0,
        explain: "int holds integers. boolean is true/false. String is text.",
      },
      {
        q: "When does while (condition) stop?",
        choices: ["After one pass", "When condition becomes false", "Never"],
        correct: 1,
        explain: "The loop keeps going while the condition is true.",
      },
      {
        q: "An object is created from a…",
        choices: ["loop", "class", "package only"],
        correct: 1,
        explain: "The class is the blueprint; new builds an object from it.",
      },
      {
        q: "Which keyword starts a conditional branch?",
        choices: ["for", "if", "new"],
        correct: 1,
        explain: "if decides. for repeats. new constructs objects.",
      },
    ],
  },
};

export const futureWorlds = [
  "Data Structures → Algorithm Forest",
  "DBMS → Database City",
  "Computer Networks → Network Universe",
];

export function buildTrack(subject, demo) {
  const g = demo ? 0.85 : 1;
  const z = (n) => n * g;
  if (subject === "automata") {
    return [
      { type: "orb", z: z(24), lane: 0, orbIndex: 0 },
      { type: "orb", z: z(48), lane: 2, orbIndex: 1 },
      { type: "hazard", z: z(70), lane: 1, hazardIndex: 1 },
      { type: "orb", z: z(92), lane: 1, orbIndex: 2 },
      { type: "quiz", z: z(118), quizIndex: 0 },
      { type: "orb", z: z(160), lane: 0, orbIndex: 3 },
      { type: "hazard", z: z(184), lane: 0, hazardIndex: 0 },
      { type: "quiz", z: z(214), quizIndex: 1 },
      { type: "orb", z: z(256), lane: 2, orbIndex: 4 },
      { type: "orb", z: z(278), lane: 1, orbIndex: 5 },
      { type: "quiz", z: z(308), quizIndex: 2 },
      { type: "core", z: z(360) },
    ];
  }
  return [
    { type: "orb", z: z(24), lane: 1, orbIndex: 0 },
    { type: "orb", z: z(48), lane: 0, orbIndex: 1 },
    { type: "hazard", z: z(70), lane: 2, hazardIndex: 0 },
    { type: "orb", z: z(94), lane: 2, orbIndex: 2 },
    { type: "quiz", z: z(120), quizIndex: 0 },
    { type: "orb", z: z(162), lane: 1, orbIndex: 3 },
    { type: "station", z: z(194), stationIndex: 0 },
    { type: "quiz", z: z(232), quizIndex: 1 },
    { type: "orb", z: z(274), lane: 0, orbIndex: 4 },
    { type: "hazard", z: z(296), lane: 1, hazardIndex: 1 },
    { type: "quiz", z: z(326), quizIndex: 2 },
    { type: "orb", z: z(360), lane: 2, orbIndex: 6 },
    { type: "core", z: z(410) },
  ];
}

export const leetcodeQuestions = [
  {
    id: "two-sum",
    title: "1. Two Sum",
    difficulty: "Easy",
    desc: `Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to <code>target</code>.<br><br>
<strong>Example 1:</strong><br>
Input: nums = [2,7,11,15], target = 9<br>
Output: [0,1]<br><br>
<strong>Example 2:</strong><br>
Input: nums = [3,2,4], target = 6<br>
Output: [1,2]`,
    starterCode: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your Java code here
        
    }
}`,
    testCases: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { input: [[3, 2, 4], 6], expected: [1, 2] }
    ],
    jsEvalName: "twoSum"
  },
  {
    id: "reverse-string",
    title: "2. Reverse String",
    difficulty: "Easy",
    desc: `Write a function that reverses a string. The input string is given as an array of characters <code>s</code>.<br><br>
<strong>Example 1:</strong><br>
Input: s = ["h","e","l","l","o"]<br>
Output: ["o","l","l","e","h"]`,
    starterCode: `class Solution {
    public void reverseString(char[] s) {
        // Write your Java code here
        
    }
}`,
    testCases: [
      { input: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] }
    ],
    jsEvalName: "reverseString"
  },
  {
    id: "palindrome-number",
    title: "3. Palindrome Number",
    difficulty: "Easy",
    desc: `Given an integer <code>x</code>, return <code>true</code> if <code>x</code> is a palindrome, and <code>false</code> otherwise.<br><br>
<strong>Example 1:</strong><br>
Input: x = 121<br>
Output: true<br><br>
<strong>Example 2:</strong><br>
Input: x = -121<br>
Output: false`,
    starterCode: `class Solution {
    public boolean isPalindrome(int x) {
        // Write your Java code here
        
    }
}`,
    testCases: [
      { input: [121], expected: true },
      { input: [-121], expected: false }
    ],
    jsEvalName: "isPalindrome"
  },
  {
    id: "fizz-buzz",
    title: "4. Fizz Buzz",
    difficulty: "Easy",
    desc: `Given an integer <code>n</code>, return a string list <code>answer</code> (1-indexed) where:<br>
- <code>answer[i] == "FizzBuzz"</code> if divisible by 3 and 5.<br>
- <code>answer[i] == "Fizz"</code> if divisible by 3.<br>
- <code>answer[i] == "Buzz"</code> if divisible by 5.<br>
- <code>answer[i] == i</code> (as string) otherwise.<br><br>
<strong>Example 2:</strong><br>
Input: n = 3<br>
Output: ["1","2","Fizz"]`,
    starterCode: `class Solution {
    public List<String> fizzBuzz(int n) {
        // Write your Java code here
        
    }
}`,
    testCases: [
      { input: [3], expected: ["1", "2", "Fizz"] },
      { input: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] }
    ],
    jsEvalName: "fizzBuzz"
  },
  {
    id: "valid-parentheses",
    title: "5. Valid Parentheses",
    difficulty: "Easy",
    desc: `Given a string <code>s</code> containing just the characters <code>'('</code>, <code>')'</code>, <code>'{'</code>, <code>'}'</code>, <code>'['</code> and <code>']'</code>, determine if the input string is valid.<br><br>
<strong>Example 1:</strong><br>
Input: s = "()"<br>
Output: true<br><br>
<strong>Example 2:</strong><br>
Input: s = "()[]{}"<br>
Output: true`,
    starterCode: `class Solution {
    public boolean isValid(String s) {
        // Write your Java code here
        
    }
}`,
    testCases: [
      { input: ["()"], expected: true },
      { input: ["()[]{}"], expected: true },
      { input: ["(]"], expected: false }
    ],
    jsEvalName: "isValid"
  }
];

