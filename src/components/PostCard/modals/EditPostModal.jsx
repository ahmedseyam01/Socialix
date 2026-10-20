import { useRef, useState } from "react";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import UserAvatar from "../../UserAvatar/UserAvatar";
import { useToast } from "../../ui/toastContext";
import { updatePostApi } from "../../../api/posts";

/** Edit a post's text and image. Mounted only while open, so it starts from the current post. */
export default function EditPostModal({ post, initialBody, onClose, onSaved }) {
  const toast = useToast();
  const [body, setBody] = useState(initialBody || "");
  const [newImage, setNewImage] = useState(null); // { file, previewUrl }
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) setNewImage({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    const res = await updatePostApi(post._id, body, newImage?.file || null);
    setIsSaving(false);

    if (res?.success === false) {
      toast.error(res?.message || "Failed to update post.");
      return;
    }
    const updated = res?.data?.post || res?.post || res?.data;
    const newBody = updated?.body || body;
    onSaved({ body: newBody, content: newBody, image: updated?.image || newImage?.previewUrl || post.image });
    toast.success("Post updated successfully!");
    onClose();
  };

  const previewSrc = newImage?.previewUrl || post.image;

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit Post"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <UserAvatar user={post.user} size="lg" />
          <div className="flex flex-col">
            <span className="font-bold text-ink">{post.user?.name}</span>
            <span className="text-xs text-ink-faint font-semibold">Editing post</span>
          </div>
        </div>

        <label htmlFor={`edit-body-${post._id}`} className="sr-only">
          Post text
        </label>
        <textarea
          id={`edit-body-${post._id}`}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What's on your mind?"
          rows={4}
          className="w-full bg-surface-muted rounded-2xl p-4 text-ink font-medium text-md focus:outline-none focus:border-primary transition-colors resize-none border border-line"
        />

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold text-ink-muted uppercase tracking-wider">Post Image</span>
          {previewSrc && (
            <div className="relative rounded-2xl overflow-hidden border border-line bg-surface-muted flex items-center justify-center max-h-56">
              <img src={previewSrc} alt="Post attachment preview" className="max-h-56 object-contain" />
              {newImage && (
                <button
                  type="button"
                  onClick={() => setNewImage(null)}
                  aria-label="Discard new image"
                  className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white w-8 h-8 rounded-full flex items-center justify-center border-0 cursor-pointer"
                >
                  <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageSelect} />
          <Button variant="secondary" size="sm" icon="fa-regular fa-image" className="self-start" onClick={() => fileInputRef.current?.click()}>
            {previewSrc ? "Change Photo" : "Upload Photo"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
