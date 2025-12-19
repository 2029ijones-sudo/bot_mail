const { createClient } = require("@supabase/supabase-js");
const formidable = require("formidable");

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const form = new formidable.IncomingForm();
  form.parse(event.body, async (err, fields, files) => {
    if (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }

    try {
      const botId = fields.botId;
      const avatar = files.avatar; // PNG
      const fbx = files.fbx;       // FBX model

      if (avatar) {
        await supabase.storage
          .from("bot-assets")
          .upload(`avatars/${botId}.png`, avatar.filepath, { upsert: true });
      }

      if (fbx) {
        await supabase.storage
          .from("bot-assets")
          .upload(`models/${botId}.fbx`, fbx.filepath, { upsert: true });
      }

      return { statusCode: 200, body: JSON.stringify({ message: "Assets uploaded!" }) };
    } catch (uploadErr) {
      return { statusCode: 500, body: JSON.stringify({ error: uploadErr.message }) };
    }
  });
};
