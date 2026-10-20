import { useState, useEffect } from "react";
import Button from "../ui/Button";
import { useParams, useNavigate } from "react-router-dom";
import { getSinglePost, getPostComments } from "../../api/posts";
import Loading from "../Loading/Loading";
import PostCard from "../PostCard/PostCard";

// Remount per post so navigating between posts starts from a clean loading state
export default function SinglePosts() {
  const { id } = useParams();
  return <SinglePostPage key={id} postIdFromUrl={id} />;
}

function SinglePostPage({ postIdFromUrl }) {
  const navigate = useNavigate();
  const [postData, setPostData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let ignore = false;

    Promise.all([getSinglePost(postIdFromUrl), getPostComments(postIdFromUrl)]).then(
      ([postResponse, commentsResponse]) => {
        if (ignore) return;
        const isOk = (res) => res?.success === true || res?.message?.toLowerCase() === "success";

        if (isOk(postResponse)) {
          const extractedPost = postResponse.post || postResponse.data?.post || postResponse.data || null;
          const commentsList = isOk(commentsResponse)
            ? commentsResponse.comments || commentsResponse.data?.comments || commentsResponse.data
            : [];
          setPostData(extractedPost ? { ...extractedPost, comments: Array.isArray(commentsList) ? commentsList : [] } : null);
        } else {
          setErrorMessage(postResponse?.error || postResponse?.message || "Failed to load post.");
        }
        setIsLoading(false);
      }
    );

    return () => {
      ignore = true;
    };
  }, [postIdFromUrl]);

  const handlePostUpdateAction = (updatedFields) => {
    setPostData((previousPostState) => (previousPostState ? { ...previousPostState, ...updatedFields } : previousPostState));
  };

  return (
    <>
      <div className="min-h-screen py-6 px-4">
        <div className="max-w-[800px] mx-auto">
          {isLoading ? (
            <div className="flex flex-col gap-8">
              <Loading />
            </div>
          ) : errorMessage || !postData ? (
            <div className="min-h-[50vh] flex justify-center items-center">
              <div className="text-center bg-surface p-10 rounded-card shadow-sm border border-line">
                <i className="fa-solid fa-circle-exclamation text-4xl text-red-400 mb-4 block" />
                <p className="text-red-500 font-bold mb-2">Oops! Something went wrong</p>
                <p className="text-ink-faint text-sm mb-6">{errorMessage || "Post not found"}</p>
                <Button variant="secondary" icon="fa-solid fa-arrow-left" onClick={() => navigate(-1)}>
                  Go Back
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Breadcrumbs Navigation */}
              <div className="flex items-center gap-2 mb-6 text-ink-muted font-semibold text-md">
                <button onClick={() => navigate(-1)} className="hover:text-ink transition-colors flex items-center gap-1.5">
                  <i className="fa-solid fa-chevron-left text-sm" /> Back
                </button>          
                <span className="text-gray-300">/</span>
                <span className="text-primary-ink flex items-center gap-2">
                  <i className="fa-regular fa-file-lines" /> Post Details
                </span>
              </div>

              {/* Main Post Content */}
              <PostCard 
                key={`post-${postData._id}-${postData.comments?.length}`}
                post={postData} 
                isSingleView={true} 
                onUpdate={handlePostUpdateAction}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
