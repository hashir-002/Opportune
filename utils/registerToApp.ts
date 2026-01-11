

import { supabase } from "../lib/supabase";

export const registerToApp = async ({name, email, password, role} : any) => {
  try {
    // 1. Register with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    const user = authData.user;
    const session = authData.session;
    if (!user) throw new Error('No user returned from Supabase Auth.');

    // 2. Insert into "users" table
    const { error: insertError } = await supabase.from('users').insert([
      {
        id: user.id, // same as Supabase Auth user id
        name,
        email,
        role,
      },
    ]);

    if (insertError) throw insertError;

    return { success: true, user, session };
  } catch (error: any) {
    console.error('Error in registerToApp:', error.message);
    return { success: false, error: error.message };
  }
};
