// utils/getStudentPendingProjects.js
import { supabase } from '../lib/supabase';

/**
 * Fetches all pending projects and expands the 'from' field (client info)
 */
export const getStudentPendingProjects = async () => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        from:from (
          id,
          name,
          type,
          address,
          about,
          profile_img,
          cover_img
        )
      `)
      .eq('status', 'pending');

    if (error) {
      console.error('Error fetching pending projects:', error.message);
      return [];
    }

    return data;
  } catch (err) {
    console.error('Unexpected error in getStudentPendingProjects:', err);
    return [];
  }
};
