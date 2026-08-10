import axios from "axios";

export async function getPosts(limit = 10, page = 1) {
  try {
    const { data } = await axios.get(`https://route-posts.routemisr.com/posts?limit=${limit}&page=${page}`, {
      headers: {
        token: localStorage.getItem("token"),
      },
    });
    return data;
  } catch (err) {
    console.log(err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

export async function getUserPosts(userId, limit = 10, page = 1) {
  try {
    const { data } = await axios.get(`https://route-posts.routemisr.com/users/${userId}/posts?limit=${limit}&page=${page}`, {
      headers: {
        token: localStorage.getItem("token"),
      },
    });
    return data;
  } catch (err) {
    console.log(err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

export async function getSinglePost(postId) {
  try {
    const { data } = await axios.get(`https://route-posts.routemisr.com/posts/${postId}`, {
      headers: {
        token: localStorage.getItem("token"),
      },
    });
    return data;
  } catch (err) {
    console.log(err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

export async function getPostComments(postId) {
  try {
    const { data } = await axios.get(`https://route-posts.routemisr.com/posts/${postId}/comments`, {
      headers: {
        token: localStorage.getItem("token"),
      },
    });
    console.log("Comments data:", data);
    return data;
  } catch (err) {
    console.log(err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

export async function createPostApi(body, image = null) {
  try {
    const token = localStorage.getItem("token");
    let response;
    if (image) {
      const formData = new FormData();
      formData.append("body", body || "");
      formData.append("image", image);
      response = await axios.post("https://route-posts.routemisr.com/posts", formData, {
        headers: {
          token: token,
          "Content-Type": "multipart/form-data",
        },
      });
    } else {
      response = await axios.post("https://route-posts.routemisr.com/posts", { body: body || "" }, {
        headers: {
          token: token,
        },
      });
    }
    return response.data;
  } catch (err) {
    console.log(err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Toggle like on a post — returns { liked, likesCount }
export async function togglePostLike(postId) {
  try {
    const { data } = await axios.put(
      `https://route-posts.routemisr.com/posts/${postId}/like`,
      {},
      { headers: { token: localStorage.getItem("token") } }
    );
    return data;
  } catch (err) {
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Fetch the list of users who liked a post — returns meta.pagination.total for count
export async function getPostLikes(postId, page = 1, limit = 20) {
  try {
    const { data } = await axios.get(
      `https://route-posts.routemisr.com/posts/${postId}/likes?page=${page}&limit=${limit}`,
      { headers: { token: localStorage.getItem("token") } }
    );
    return data;
  } catch (err) {
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Update post by ID
export async function updatePostApi(postId, body, image = null) {
  try {
    const token = localStorage.getItem("token");
    let response;
    if (image) {
      const formData = new FormData();
      if (body !== undefined && body !== null) formData.append("body", body);
      formData.append("image", image);
      response = await axios.put(`https://route-posts.routemisr.com/posts/${postId}`, formData, {
        headers: {
          token: token,
          "Content-Type": "multipart/form-data",
        },
      });
    } else {
      const formData = new FormData();
      formData.append("body", body || "");
      response = await axios.put(`https://route-posts.routemisr.com/posts/${postId}`, formData, {
        headers: {
          token: token,
        },
      });
    }
    return response.data;
  } catch (err) {
    console.log("updatePostApi error:", err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Delete post by ID
export async function deletePostApi(postId) {
  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.delete(`https://route-posts.routemisr.com/posts/${postId}`, {
      headers: {
        token: token,
      },
    });
    return data;
  } catch (err) {
    console.log("deletePostApi error:", err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Share post by ID (with optional caption / body)
export async function sharePostApi(postId, body = "") {
  try {
    const token = localStorage.getItem("token");
    const payload = body ? { body } : {};
    const { data } = await axios.post(
      `https://route-posts.routemisr.com/posts/${postId}/share`,
      payload,
      {
        headers: {
          token: token,
        },
      }
    );
    return data;
  } catch (err) {
    console.log("sharePostApi error:", err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Bookmark / Save post by ID
export async function bookmarkPostApi(postId) {
  try {
    const token = localStorage.getItem("token");
    let data;
    try {
      const res = await axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/bookmark`,
        {},
        { headers: { token } }
      );
      data = res.data;
    } catch (e) {
      const res = await axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/bookmark`,
        {},
        { headers: { token } }
      );
      data = res.data;
    }
    return data;
  } catch (err) {
    console.log("bookmarkPostApi error:", err);
    return err.response?.data || { message: err.message || "Network Error" };
  }
}

// Get user bookmarked posts
export async function getBookmarksApi() {
  try {
    const token = localStorage.getItem("token");
    const { data } = await axios.get(
      `https://route-posts.routemisr.com/posts/bookmarks`,
      { headers: { token } }
    );
    return data;
  } catch (err) {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(
        `https://route-posts.routemisr.com/bookmarks`,
        { headers: { token } }
      );
      return data;
    } catch (e) {
      console.log("getBookmarksApi error:", err);
      return err.response?.data || { message: err.message || "Network Error" };
    }
  }
}




