import { supabase } from '../lib/supabase';

export const checkStudentProfileExists = async (): Promise<boolean> => {
  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;

    return !!data;
  } catch (err) {
    console.error('Error checking student profile:', err);
    return false;
  }
};

