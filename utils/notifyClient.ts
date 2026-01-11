// utils/notifyClient.js
import { supabase } from '../lib/supabase';

export const notifyClient = async (projectId, message) => {
  try {
    // ✅ Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    const userId = user?.id;
    if (!userId) throw new Error('No logged in user');

    // ✅ Fetch project info to get the client ID
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('from')
      .eq('id', projectId)
      .single();

    if (projectError) throw projectError;
    if (!project?.from) throw new Error('Client not found for this project');

    const clientId = project.from;

    // ✅ Insert into client_notifications
    const { error: insertError } = await supabase
      .from('client_notifications')
      .insert([
        {
          from: userId,
          to: clientId,
          project_id: projectId,
          message: message,
        },
      ]);

    if (insertError) throw insertError;

    console.log('📨 Notification sent successfully');
    return true;
  } catch (error) {
    console.error('❌ Error in notifyClient:', error.message);
    return false;
  }
};
