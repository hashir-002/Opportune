// utils/editProfile.js
import { supabase } from '../lib/supabase';


export const editProfile = async ({userId, name, city, status, about, title, image}: any) => {
  try {
    if (!userId) {
      throw new Error('User ID is required.');
    }

    const updates = {
      id: userId,
      name,
      city,
      status,
      about,
      title,
      image,
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(updates, { onConflict: 'id' }) // ensures it uses `id` as key
      .select()
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (error : any) {
    console.error('Error updating profile:', error.message);
    return { success: false, error: error.message };
  }
};
