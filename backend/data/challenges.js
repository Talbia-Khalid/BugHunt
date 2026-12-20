const challenges = [
    {
        title: "The Broken Calculator",
        description: "This calculator should add two numbers, but something is wrong. Find and fix the bug.",
        difficulty: "Easy",
        category: "Logical Error",
        language: "javascript",
        starterCode: `function addNumbers(a, b) {
    return a - b;
}`,
        testCases: [
            {
                input: "5, 3",
                testCode: "console.log(addNumbers(5, 3));",
                expectedOutput: "8"
            },
            {
                input: "10, 5",
                testCode: "console.log(addNumbers(10, 5));",
                expectedOutput: "15"
            },
            {
                input: "2, 7",
                testCode: "console.log(addNumbers(2, 7));",
                expectedOutput: "9"
            }
        ],
        points: 100
    },
    {
        title: "The Missing Return",
        description: "The function calculates the square of a number but fails to return the correct result.",
        difficulty: "Medium",
        category: "Runtime / Logic",
        language: "javascript",
        starterCode: `function square(number) {
    let result = number * number;
}`,
        testCases: [
            {
                input: "4",
                testCode: "console.log(square(4));",
                expectedOutput: "16"
            },
            {
                input: "5",
                testCode: "console.log(square(5));",
                expectedOutput: "25"
            }
        ],
        points: 200
    },
    {
        title: "The Infinite Loop",
        description: "This function is supposed to count from 1 to 5. Find the condition that causes the problem.",
        difficulty: "Hard",
        category: "Loop Error",
        language: "javascript",
        starterCode: `function countNumbers() {
    let i = 1;

    while (i <= 5) {
        console.log(i);
    }
}`,
        testCases: [
            {
                input: "countNumbers()",
                testCode: "countNumbers();",
                expectedOutput: "1\n2\n3\n4\n5"
            }
        ],
        points: 300
    }
];
module.exports = challenges;
