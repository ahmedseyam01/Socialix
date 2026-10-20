import useScrollToTop from "../../hooks/useScrollToTop";
import { useParams, useNavigate } from "react-router-dom";
import * as postsApi from "../../api/posts";
import useApiQuery from "../../hooks/useApiQuery";
import ErrorState from "../ui/ErrorState";
import Loading from "../Loading/Loading";
import PostCard from "../PostCard/PostCard";

/** The post with its comments attached. Comments failing to load isn't fatal. */
async function fetchPostWithComments(postId) {
  const [postResult, commentsResult] = await Promise.all([postsApi.getPost(postId), postsApi.getPostComments(postId)]);
  if (!postResult.success) return postResult;
  if (!postResult.post) return { success: false, message: "Post not found" };
  return { success: true, post: { ...postResult.post, comments: commentsResult.success ? commentsResult.comments : [] } };
}

// Remount per post so navigating between posts starts from a clean loading state
export default function SinglePost() {
  const { id } = useParams();
  return <SinglePostPage key={id} postId={id} />;
}

function SinglePostPage({ postId }) {
  const navigate = useNavigate();
  const { data: post, setData: setPost, isLoading, error } = useApiQuery(() => fetchPostWithComments(postId), (result) => result.post, [postId]);

  useScrollToTop();

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-[800px] mx-auto">
        {isLoading ? (
          <div className="flex flex-col gap-8">
            <Loading />
          </div>
        ) : error ? (
          <ErrorState message={error} onBack={() => navigate(-1)} />
        ) : (
          <div className="flex flex-col">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-6 text-ink-muted font-semibold text-md">
              <button type="button" onClick={() => navigate(-1)} className="hover:text-ink transition-colors flex items-center gap-1.5 bg-transparent border-0 cursor-pointer p-0 text-ink-muted">
                <i className="fa-solid fa-chevron-left text-sm" aria-hidden="true" /> Back
              </button>
              <span className="text-ink-faint" aria-hidden="true">/</span>
              <span className="text-primary-ink flex items-center gap-2">
                <i className="fa-regular fa-file-lines" aria-hidden="true" /> Post Details
              </span>
            </nav>

            <PostCard
              post={post}
              isSingleView
              onUpdate={(changes) => (changes.isDeleted ? navigate("/", { replace: true }) : setPost((current) => ({ ...current, ...changes })))}
            />
          </div>
        )}
      </div>
    </div>
  );
}
