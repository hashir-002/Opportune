// utils/getLoggedInClientDetails.ts
import { supabase } from '../lib/supabase';

export const getLoggedInClientDetails = async () => {
  try {
    // Get the current logged-in user
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error('No logged-in user found.');

    // Fetch client details by user ID
    const { data, error } = await supabase
      .from('client')
      .select('*')
      .eq('id', user.id)
      .single(); // since there's only one client per user

    if (error) throw error;

    return data;
  } catch (err) {
    console.error('Error fetching client details:', err.message);
    return null;
  }
};
