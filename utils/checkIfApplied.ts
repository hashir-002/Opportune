// utils/checkIfApplied.js
import { supabase } from '../lib/supabase';

export const checkIfApplied = async (projectId) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    const userId = user?.id;
    if (!userId) throw new Error('No user logged in.');

    // Check if an application already exists
    const { data: existingApp, error } = await supabase
      .from('applications')
      .select('*')
      .eq('project_id', projectId)
      .eq('applicant_id', userId)
      .maybeSingle(); // <- safer alternative to .single()

    if (error) throw error;

    return !!existingApp; // returns true if application exists
  } catch (error) {
    console.error('❌ Error in checkIfApplied:', error.message);
    return false;
  }
};
