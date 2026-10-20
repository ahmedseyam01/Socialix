import Button from "../ui/Button";
import ProfileSecurity from "./ProfileSecurity";
import { asButton } from "../../utils/a11y";
import { hasCustomPhoto } from "../../utils/avatar";
import { DEFAULT_API_AVATAR } from "../../context/contexts";

/** The Settings tab of your own profile: photo + security links. */
export default function ProfileSettings({ photo, isUploading, onChangePhoto, onRemovePhoto }) {
  return (
    <div className="space-y-6 mb-12">
      <div className="bg-surface rounded-3xl p-8 border border-line shadow-sm flex flex-col items-center text-center">
        <div
          className="w-24 h-24 mb-5 rounded-full overflow-hidden ring-4 ring-primary/20 shadow-lg cursor-pointer relative group"
          {...asButton(onChangePhoto, "Change profile photo")}
        >
          {isUploading ? (
            <div className="w-full h-full flex items-center justify-center bg-surface-muted">
              <i className="fa-solid fa-spinner fa-spin text-2xl text-primary-ink" aria-hidden="true" />
            </div>
          ) : (
            <>
              <img
                src={photo || DEFAULT_API_AVATAR}
                alt="Profile"
                onError={(event) => {
                  if (event.target.src !== DEFAULT_API_AVATAR) event.target.src = DEFAULT_API_AVATAR;
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <i className="fa-solid fa-camera text-white text-xl" aria-hidden="true" />
              </div>
            </>
          )}
        </div>
        <h4 className="text-lg font-bold text-ink mb-1">Profile Photo</h4>
        <p className="text-xs text-ink-faint uppercase font-bold tracking-widest mb-5">Click photo or button to change</p>
        <Button onClick={onChangePhoto} isLoading={isUploading} icon="fa-solid fa-cloud-arrow-up">
          {isUploading ? "Uploading..." : "Change Photo"}
        </Button>
        {hasCustomPhoto(photo) && (
          <Button variant="danger-outline" className="mt-3" icon="fa-solid fa-trash-can" onClick={onRemovePhoto} disabled={isUploading}>
            Remove Photo
          </Button>
        )}
      </div>

      <ProfileSecurity />
    </div>
  );
}
