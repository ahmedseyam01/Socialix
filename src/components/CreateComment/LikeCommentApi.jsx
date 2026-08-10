import axios from "axios";

export async function likeCommentApi(commentId, postId = null) {
  const token = localStorage.getItem("token");
  if (!token) return { message: "No authentication token found" };

  const config = {
    headers: { token },
    timeout: 8000,
  };

  const attempts = [];
  if (postId) {
    attempts.push(
      () => axios.put(`https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/like`, {}, config),
      () => axios.post(`https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}/like`, {}, config)
    );
  }
  attempts.push(
    () => axios.put(`https://route-posts.routemisr.com/comments/${commentId}/like`, {}, config),
    () => axios.post(`https://route-posts.routemisr.com/comments/${commentId}/like`, {}, config),
    () => axios.put(`https://route-posts.routemisr.com/posts/comments/${commentId}/like`, {}, config),
    () => axios.post(`https://route-posts.routemisr.com/posts/comments/${commentId}/like`, {}, config)
  );

  for (const executeCall of attempts) {
    try {
      const res = await executeCall();
      if (res && res.data) {
        console.log("likeCommentApi success:", res.data);
        return res.data;
      }
    } catch (err) {
      // try next attempt
    }
  }

  return { message: "All comment like endpoints failed" };
}
