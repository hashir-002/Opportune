// utils/getProjectDetails.js
import { supabase } from '../lib/supabase';

export const getProjectDetails = async (projectId) => {
  try {
    // Fetch project and related client data
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        from:client (
          id,
          name,
          type,
          address,
          about,
          cover_img,
          profile_img
        )
      `)
      .eq('id', projectId)
      .single();

    if (error) {
      console.error('Error fetching project details:', error);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Unexpected error in getProjectDetails:', err);
    return null;
  }
};
