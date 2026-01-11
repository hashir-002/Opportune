// utils/uploadToCloudinary.js
export const uploadToCloudinary = async (imageUri) => {
  const CLOUD_NAME = 'dspzxvbki'; // <-- replace with your Cloudinary cloud name
  const UPLOAD_PRESET = 'new_upload'; // <-- replace with your unsigned upload preset

  const data = new FormData();
  data.append('file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'profile.jpg',
  });
  data.append('upload_preset', UPLOAD_PRESET);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: data,
    });

    const result = await response.json();
    if (result.secure_url) {
      return result.secure_url;
    } else {
      throw new Error('Failed to get Cloudinary URL');
    }
  } catch (error) {
    console.error('Cloudinary upload failed:', error);
    throw error;
  }
};
