import { supabase } from "../lib/supabase";

type AcceptApplicationParams = {
  projectId: string;
  studentId: string; // the "from" user id from notification
};

export const acceptApplication = async ({ projectId, studentId }: AcceptApplicationParams) => {
  try {
    if (!projectId || !studentId) {
      throw new Error("projectId and studentId are required");
    }

    // 1) Update applications table: set status = 'accepted' for rows where project_id = projectId
    const { error: appErr } = await supabase
      .from('applications')
      .update({ status: 'accepted' })
      .eq('project_id', projectId);
    if (appErr) throw appErr;

    // 2) Update projects table: set status = 'active' and assigned_to = studentId for the project
    const { error: projErr } = await supabase
      .from('projects')
      .update({ status: 'active', assigned_to: studentId })
      .eq('id', projectId);
    if (projErr) throw projErr;

    return { success: true };
  } catch (err: any) {
    console.error('Error accepting application:', err.message);
    return { success: false, error: err.message };
  }
}


