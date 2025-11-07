// นี่คือโค้ด "หลังบ้าน" (netlify/functions/getAISuggestions.js)

exports.handler = async (event, context) => {
    // 1. ตรวจสอบว่าข้อมูลถูกส่งมาถูกต้อง
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    let body;
    try {
        body = JSON.parse(event.body);
    } catch (error) {
        return { statusCode: 400, body: 'Bad Request: Invalid JSON' };
    }

    const prompt = body.prompt;
    if (!prompt) {
        return { statusCode: 400, body: 'Bad Request: Missing "prompt"' };
    }

    // 2. ดึง "Key ลับ" จาก "ตู้เซฟ" (Environment Variable)
    const API_KEY = process.env.GEMINI_API_KEY;

    if (!API_KEY) {
        return { statusCode: 500, body: 'Server Error: API Key not set' };
    }

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`;

    // 3. โทรหา Google AI (ในนามของเซิร์ฟเวอร์)
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) {
            const errorBody = await response.json();
            throw new Error(errorBody.error.message || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;

        // 4. ส่ง "เฉพาะคำตอบ" กลับไปที่หน้าร้าน
        return {
            statusCode: 200,
            body: JSON.stringify({ text: aiText })
        };

    } catch (err) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message })
        };
    }
};