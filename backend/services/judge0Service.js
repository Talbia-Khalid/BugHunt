const JUDGE0_URL = process.env.JUDGE0_API_URL;
const API_KEY = process.env.ONLINECOMPILER_API_KEY;
const JAVASCRIPT_LANGUAGE_ID = 63;

const API_HEADERS = {
    "Content-Type": "application/json",
    "Authorization": API_KEY,
};

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const executeCode = async (sourceCode) => {
    if (!JUDGE0_URL || !API_KEY) {
        throw new Error(
            "OnlineCompiler API URL or API key is missing. Check your .env file."
        );
    }

    // Step 1: Submit code for execution
    const submitResponse = await fetch(
        `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
        {
            method: "POST",
            headers: API_HEADERS,
            body: JSON.stringify({
                source_code: sourceCode,
                language_id: JAVASCRIPT_LANGUAGE_ID,
                cpu_time_limit: 2,
                wall_time_limit: 5,
            }),
        }
    );

    if (!submitResponse.ok) {
        const errorDetails = await submitResponse.text();

        throw new Error(
            `OnlineCompiler submission failed: ${submitResponse.status} - ${errorDetails}`
        );
    }

    const submission = await submitResponse.json();

    if (!submission.token) {
        throw new Error(
            "OnlineCompiler did not return a submission token."
        );
    }

    // Step 2: Wait for execution and retrieve result
    for (let attempt = 0; attempt < 20; attempt++) {
        await sleep(1000);

        const resultResponse = await fetch(
            `${JUDGE0_URL}/submissions/${submission.token}?base64_encoded=false`,
            {
                method: "GET",
                headers: API_HEADERS,
            }
        );

        if (!resultResponse.ok) {
            const errorDetails = await resultResponse.text();

            throw new Error(
                `OnlineCompiler result failed: ${resultResponse.status} - ${errorDetails}`
            );
        }

        const result = await resultResponse.json();

        // Status 1 = In Queue, 2 = Processing
        if (result.status.id !== 1 && result.status.id !== 2) {
            return result;
        }
    }

    throw new Error(
        "Code execution timed out while waiting for OnlineCompiler."
    );
};
module.exports = { executeCode };
