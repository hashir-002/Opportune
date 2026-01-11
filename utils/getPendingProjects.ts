import { supabase } from '../lib/supabase';


export const getPendingProjects = async () => {
  try {
    // Get current logged-in user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error('User not logged in');

    // Fetch projects with matching `from` and `status`
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('from', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (err) {
    console.error('Error fetching pending projects:', err.message);
    return [];
  }
};
