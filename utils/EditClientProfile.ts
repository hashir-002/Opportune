// utils/EditClientProfile.js
import { supabase } from '../lib/supabase';


export const EditClientProfile = async ({
  name,
  type,
  address,
  about,
  cover_img,
  profile_img,
}: any) => {
  try {
    // ✅ 1. Get current logged-in user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error('User not authenticated');
    }

    // ✅ 2. Upsert into "clients" table
    const { error } = await supabase.from('client').upsert(
      {
        id: user.id,
        name,
        type,
        address,
        about,
        cover_img,
        profile_img,
      },
      { onConflict: 'id' } // ensures upsert is based on id
    );

    if (error) throw error;

    return { success: true };
  } catch (err) {
    console.error('Error in EditClientProfile:', err.message);
    return { success: false, error: err.message };
  }
};
