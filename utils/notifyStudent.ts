import { supabase } from '../lib/supabase';

type NotifyStudentParams = {
  projectId: string;
  studentId: string;
  message: string;
};

export const notifyStudent = async ({ projectId, studentId, message }: NotifyStudentParams) => {
  try {
    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    const userId = user?.id;
    if (!userId) throw new Error('No logged in user');

    // Insert into student_notifications
    const { error: insertError } = await supabase
      .from('student_notifications')
      .insert([
        {
          from: userId,
          to: studentId,
          project_id: projectId,
          message: message,
        },
      ]);

    if (insertError) throw insertError;

    console.log('📨 Notification sent to student successfully');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Error in notifyStudent:', error.message);
    return { success: false, error: error.message };
  }
};

