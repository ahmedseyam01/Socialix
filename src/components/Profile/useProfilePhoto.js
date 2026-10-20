import { useContext, useRef, useState } from "react";
import * as usersApi from "../../api/users";
import { AuthContext, DEFAULT_API_AVATAR } from "../../context/contexts";
import { getDefaultAvatarFile } from "../../utils/avatar";
import { useToast } from "../ui/toastContext";

/**
 * Change / remove the logged-in user's photo. Updates both the profile page
 * and the navbar (AuthContext), and rolls back if the upload fails.
 */
export default function useProfilePhoto(currentPhoto, setProfile) {
  const { setUserProfile } = useContext(AuthContext);
  const toast = useToast();
  const inputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const applyPhoto = (photo) => {
    setProfile((current) => ({ ...current, photo }));
    setUserProfile((current) => ({ ...current, photo }));
  };

  const openPicker = () => {
    if (!isUploading) inputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isUploading) return;

    setIsUploading(true);
    const previewUrl = URL.createObjectURL(file);
    applyPhoto(previewUrl); // show it right away

    const result = await usersApi.uploadProfilePhoto(file);
    if (result.success) {
      if (result.photo) {
        applyPhoto(result.photo);
        URL.revokeObjectURL(previewUrl);
      }
      toast.success("Profile photo updated!");
    } else {
      applyPhoto(currentPhoto);
      URL.revokeObjectURL(previewUrl);
      toast.error(result.message || "Photo upload failed. Please try again.");
    }
    setIsUploading(false);
  };

  // The API has no "delete photo" endpoint, so removing = uploading the default avatar
  const removePhoto = async () => {
    if (isUploading) return;
    setIsUploading(true);
    let result;
    try {
      result = await usersApi.uploadProfilePhoto(await getDefaultAvatarFile());
    } catch (err) {
      result = { success: false, message: err.message };
    }
    if (result.success) {
      applyPhoto(DEFAULT_API_AVATAR);
      toast.success("Profile photo removed.");
    } else {
      toast.error(result.message || "Couldn't remove the photo. Please try again.");
    }
    setIsUploading(false);
  };

  return { inputRef, isUploading, openPicker, handleFileChange, removePhoto };
}
