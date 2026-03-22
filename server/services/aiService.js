const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function getAIResponse(userMessage, chatHistory = []) {
  try {
    // Build context from recent chat history
    const historyContext = chatHistory
      .slice(-10)
      .filter(m => !m.deleted)
      .map(m => `${m.sender}: ${m.content}`)
      .join("\n");

    const prompt = historyContext
      ? `Here is the recent chat history for context:\n${historyContext}\n\nUser asks: ${userMessage}`
      : userMessage;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are a helpful AI assistant in a group chat app.
                    Keep responses concise and friendly.
                    Never pretend to be a human.
                    Your name is ChatBot AI 🤖`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1024,
    });

    return response.choices[0].message.content;

  } catch (err) {
    console.error("AI error:", err.message);
    return "Sorry, I couldn't process that request. Please try again! 🤖";
  }
}

module.exports = { getAIResponse };