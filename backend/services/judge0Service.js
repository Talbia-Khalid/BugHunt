const JUDGE0_URL = process.env.JUDGE0_API_URL;
const JAVASCRIPT_LANGUAGE_ID = 63;

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const executeCode = async (sourceCode) => {
    // Submit code
    const submitResponse = await fetch(
        `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                source_code: sourceCode,
                language_id: JAVASCRIPT_LANGUAGE_ID,
                cpu_time_limit: 2,
                wall_time_limit: 5,
            }),
        }
    );

    if (!submitResponse.ok) {
        throw new Error(`Judge0 submission failed: ${submitResponse.status}`);
    }

    const submission = await submitResponse.json();
    if (!submission.token) {
        throw new Error("Judge0 did not return a submission token");
    }
    // Wait for execution and retrieve result
    for (let attempt = 0; attempt < 20; attempt++) {
        await sleep(1000);
        const resultResponse = await fetch(
            `${JUDGE0_URL}/submissions/${submission.token}?base64_encoded=false`,
        );

        if (!resultResponse.ok) {
            throw new Error(`Judge0 result failed: ${resultResponse.status}`);
        }

        const result = await resultResponse.json();
        // Status 1 = In Queue, 2 = Processing
        if (result.status.id !== 1 && result.status.id !== 2) {
            return result;
        }
    }
    throw new Error("Code execution timed out while waiting for Judge0");
};
module.exports = { executeCode };
