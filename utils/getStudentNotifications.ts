import { supabase } from "../lib/supabase";

type StudentNotificationFrom = {
  id: string;
  name: string | null;
};

export type StudentNotification = {
  id: string;
  message?: string | null;
  created_at?: string | null;
  isViewed?: boolean | null;
  from?: StudentNotificationFrom | null;
  project_id?: { id: string; title: string | null; status: string | null } | string | null;
  to?: string | null;
  [key: string]: any;
};

export const getStudentNotifications = async () => {
  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) throw new Error("No logged-in user found.");

    const { data, error } = await supabase
      .from("student_notifications")
      // Expand foreign keys: "from" (profiles) and "project_id" (projects)
      .select("id,message,created_at,isViewed,to, from(id,name), project_id(id,title,status)")
      .eq("to", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return { success: true, data: (data as unknown as StudentNotification[]) ?? [] };
  } catch (err: any) {
    console.error("Error fetching student notifications:", err.message);
    return { success: false, error: err.message };
  }
};

