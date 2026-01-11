import { Alert } from "react-native";
import { supabase } from "../lib/supabase";


export const getLoggedInStudentDetails = async () => {
  try {
    // 🔹 Get currently logged-in user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    if (!user) {
      throw new Error('No user is currently logged in.');
    }

    // 🔹 Fetch the user's profile from the "profiles" table
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (err) {
    Alert.alert('It seems you have not entered your details yet. Please update your profile to continue.')
    return { success: false, error: err.message };
  }
};
