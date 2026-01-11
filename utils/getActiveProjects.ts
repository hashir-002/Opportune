import { supabase } from '../lib/supabase';

export const getActiveProjects = async () => {
  try {
    // ✅ Get current logged-in user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error('User not logged in');

    // ✅ Fetch 'active' projects created by the current client
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        assigned_to (*)
      `)
      .eq('from', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    console.log('✅ Active projects fetched successfully:', data);
    return data || [];
  } catch (err) {
    console.error('❌ Error fetching active projects:', err.message);
    return [];
  }
};
