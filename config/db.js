const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase environment variables. Please check your .env file."
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("count")
      .limit(1);

    if (error) {
      console.error("Supabase connection failed:", error.message);
      return false;
    }

    console.log("Successfully connected to Supabase");
    return true;
  } catch (error) {
    console.error("Error testing Supabase connection:", error.message);
    return false;
  }
};

const initializeDatabase = async () => {
  try {
    const { error } = await supabase.from("users").select("*").limit(1);

    if (error && error.code === "42P01") {
      console.log(
        "Users table does not exist. Please create it in your Supabase dashboard."
      );
    } else {
      console.log("Users table is ready");
    }
  } catch (error) {
    console.error("Error checking database setup:", error.message);
  }
};

module.exports = {
  supabase,
  testConnection,
  initializeDatabase,
};
