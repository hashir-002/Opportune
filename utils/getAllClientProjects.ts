import { supabase } from '../lib/supabase';

export const getAllClientProjects = async () => {
  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error('User not logged in');
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('from', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data || [];
  } catch (err: any) {
    console.error('Error fetching client projects:', err.message);
    return [];
  }
};

