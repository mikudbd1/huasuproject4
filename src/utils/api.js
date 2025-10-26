'use client';
// API服务层，用于与后端交互

const API_BASE_URL = '/api';

// 通用请求方法
const request = async (endpoint, options = {}) => {
  // 只在客户端执行
  if (typeof window === 'undefined') {
    return { success: false, error: 'API requests not available on server' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    // 安全地解析响应
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      console.warn('Failed to parse JSON response:', jsonError);
      data = { error: 'Invalid response format' };
    }

    if (!response.ok) {
      throw new Error(data.error || '请求失败');
    }

    return { success: true, data };
  } catch (error) {
    console.error('API请求错误:', error);
    return { success: false, error: error.message || '网络请求失败' };
  }
};

// 模拟API响应，用于开发和部署测试
const mockResponse = (data, delay = 300) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ success: true, data });
    }, delay);
  });
};

// 用户相关API
export const userApi = {
  // 获取用户列表
  getUsers: async () => {
    // 返回模拟数据
    if (typeof window === 'undefined') {
      return mockResponse([
        { id: '1', username: 'admin', role: 'admin' },
        { id: '2', username: 'user1', role: 'user' }
      ]);
    }
    const result = await request('/users');
    if (!result.success) {
      // 如果API失败，返回模拟数据
      return mockResponse([
        { id: '1', username: 'admin', role: 'admin' },
        { id: '2', username: 'user1', role: 'user' }
      ]);
    }
    return result;
  },
  
  // 更新用户角色
  updateUserRole: (userId, role) => request('/users', {
    method: 'PUT',
    body: JSON.stringify({ userId, role }),
  }),
  
  // 更新用户积分
  updateUserPoints: (userId, points) => request(`/users/points/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ points }),
  }),
  
  // 获取用户信息
  getUser: async (userId) => {
    // 返回模拟数据
    if (typeof window === 'undefined') {
      return mockResponse({ id: userId, username: 'guest', role: 'user' });
    }
    const result = await request(`/users/${userId}`);
    if (!result.success) {
      // 如果API失败，返回模拟数据
      return mockResponse({ id: userId, username: 'guest', role: 'user' });
    }
    return result;
  },
};

// 帖子相关API
export const postApi = {
  // 获取帖子列表
  getPosts: async (filters = {}) => {
    // 返回模拟数据
    if (typeof window === 'undefined') {
      return mockResponse([
        {
          id: '1',
          title: '欢迎来到花苏论坛',
          content: '这是一个示例帖子，实际数据将在您配置Supabase后显示。',
          category: 'general',
          author_name: 'admin',
          created_at: new Date().toISOString(),
          comment_count: 0,
          like_count: 0,
          tags: ['示例']
        }
      ]);
    }
    
    const queryParams = new URLSearchParams(filters).toString();
    const result = await request(`/posts${queryParams ? `?${queryParams}` : ''}`);
    
    if (!result.success) {
      // 如果API失败，返回模拟数据
      return mockResponse([
        {
          id: '1',
          title: '欢迎来到花苏论坛',
          content: '这是一个示例帖子，实际数据将在您配置Supabase后显示。',
          category: 'general',
          author_name: 'admin',
          created_at: new Date().toISOString(),
          comment_count: 0,
          like_count: 0,
          tags: ['示例']
        }
      ]);
    }
    
    return result;
  },
  
  // 获取单个帖子
  getPost: async (postId) => {
    // 返回模拟数据
    if (typeof window === 'undefined') {
      return mockResponse({
        id: postId,
        title: '示例帖子',
        content: '这是示例内容',
        category: 'general',
        author_name: 'admin'
      });
    }
    
    const result = await request(`/posts/${postId}`);
    if (!result.success) {
      // 如果API失败，返回模拟数据
      return mockResponse({
        id: postId,
        title: '示例帖子',
        content: '这是示例内容',
        category: 'general',
        author_name: 'admin'
      });
    }
    return result;
  },
  
  // 创建帖子
  createPost: (postData) => request('/posts', {
    method: 'POST',
    body: JSON.stringify(postData),
  }),
  
  // 更新帖子
  updatePost: (postId, postData) => request('/posts', {
    method: 'PUT',
    body: JSON.stringify({ postId, ...postData }),
  }),
  
  // 删除帖子
  deletePost: (postId) => request(`/posts?postId=${postId}`, {
    method: 'DELETE',
  }),
  
  // 点赞帖子
  likePost: (postId, userId) => request(`/posts/${postId}/like`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  }),
  
  // 解锁积分解锁帖子
  unlockPost: (postId, userId) => request(`/posts/${postId}/unlock`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  }),
};

// 评论相关API
export const commentApi = {
  // 获取帖子评论
  getComments: (postId) => request(`/posts/${postId}/comments`),
  
  // 创建评论
  createComment: (commentData) => request('/comments', {
    method: 'POST',
    body: JSON.stringify(commentData),
  }),
  
  // 删除评论
  deleteComment: (commentId) => request(`/comments/${commentId}`, {
    method: 'DELETE',
  }),
};

// 认证相关API
export const authApi = {
  // 登录
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  // 注册
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  // 登出
  logout: () => request('/auth/logout', {
    method: 'POST',
  }),
  
  // 获取当前用户
  getCurrentUser: () => request('/auth/user'),
};