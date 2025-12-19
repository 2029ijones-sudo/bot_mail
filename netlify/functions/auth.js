// netlify/functions/auth.js
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY; // safe anon key
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { action, email, password } = JSON.parse(event.body);

    if (!email || !password) {
      return { statusCode: 400, body: JSON.stringify({ error: "Email and password required" }) };
    }

    let result;

    if (action === "login") {
      result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) {
        return { statusCode: 400, body: JSON.stringify({ error: result.error.message }) };
      }
      return { statusCode: 200, body: JSON.stringify({ success: true, message: "Logged in successfully" }) };
    } else if (action === "signup") {
      result = await supabase.auth.signUp({ email, password });
      if (result.error) {
        return { statusCode: 400, body: JSON.stringify({ error: result.error.message }) };
      }
      return { statusCode: 200, body: JSON.stringify({ success: true, message: "Account created! Check your email" }) };
    } else {
      return { statusCode: 400, body: JSON.stringify({ error: "Invalid action" }) };
    }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
