// utils/applyToProject.js
import { Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { notifyClient } from './notifyClient';

export const applyToProject = async (projectId) => {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    const userId = user?.id;
    if (!userId) throw new Error('No user logged in.');

    // Insert new application entry
    const { error: insertError } = await supabase
      .from('applications')
      .insert([{ project_id: projectId, applicant_id: userId }]);

    if (insertError) throw insertError;

    // Increment the project's applicant count
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('applicants',)
      .eq('id', projectId)
      .single();

    if (fetchError) throw fetchError;

    const updatedCount = (project?.applicants || 0) + 1;

    const { error: updateError } = await supabase
      .from('projects')
      .update({ applicants: updatedCount })
      .eq('id', projectId);

    if (updateError) throw updateError;



    // ✅ Send notification to client
    const message = 'A new student has applied to your project.';
    await notifyClient(projectId, message);


    Alert.alert('✅ Success', 'Your application has been submitted!');
    return true;
  } catch (error) {
    console.error('❌ Error in applyToProject:', error.message);
    Alert.alert('Error', error.message);
    return false;
  }
};
