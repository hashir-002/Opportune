import { supabase } from "../lib/supabase";

export const getStudentById = async (studentId: string) => {
  try {
    if (!studentId) throw new Error("studentId is required");

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", studentId)
      .single();

    if (error) throw error;

    return { success: true, data };
  } catch (err: any) {
    console.error("Error fetching student by id:", err.message);
    return { success: false, error: err.message };
  }
};


