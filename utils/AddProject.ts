import { supabase } from '../lib/supabase';

export const AddProject = async ({
  title,
  description,
  category,
  tech_stack,
  budget,
  dead_line,
}: any) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error('User not logged in');

    // ✅ Convert timestamp → 'YYYY-MM-DD' (for Supabase DATE column)
    const formattedDeadline =
      typeof dead_line === 'number'
        ? new Date(dead_line).toISOString().split('T')[0]
        : dead_line;

    const { data, error } = await supabase.from('projects').insert([
      {
        title,
        description,
        category,
        tech_stack,
        budget,
        dead_line: formattedDeadline,
        from: user.id,
        status: 'pending',
      },
    ]);

    if (error) throw error;

    return data;
  } catch (err) {
    console.error('Error adding project:', err.message);
    throw err;
  }
};
