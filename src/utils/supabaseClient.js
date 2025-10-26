'use client';
import { createClient } from '@supabase/supabase-js';

// 创建Supabase客户端连接
// 添加默认值以防止构建时错误
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

// 只有在客户端运行时才创建客户端实例
let supabase;
if (typeof window !== 'undefined') {
  // 确保在客户端运行时，环境变量已正确设置
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.warn('Supabase environment variables are not properly set. Some features may not work correctly.');
  }
  supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
  // 在服务器端，提供一个空对象以避免构建错误
  supabase = {
    auth: { signInWithPassword: async () => ({ data: null, error: null }) },
    from: () => ({ select: async () => ({ data: [], error: null }) })
  };
}

export { supabase };

// 认证辅助函数
export const signIn = async (username, password) => {
  try {
    if (!supabase?.auth?.signInWithPassword) {
      return { data: null, error: { message: 'Supabase authentication is not available' } };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${username}@huasuforum.local`, // 使用用户名+固定域名作为邮箱
      password,
    });
    return { data, error };
  } catch (err) {
    return { data: null, error: { message: err?.message || '登录失败' } };
  }
};

export const signUp = async (username, password, answer) => {
  try {
    if (!supabase?.auth?.signUp) {
      return { data: null, error: { message: 'Supabase authentication is not available' } };
    }
    const { data, error } = await supabase.auth.signUp({
      email: `${username}@huasuforum.local`, // 使用用户名+固定域名作为邮箱
      password,
      options: {
        data: { username, answer }, // 存储用户名和答案
      },
    });
    return { data, error };
  } catch (err) {
    return { data: null, error: { message: err?.message || '注册失败' } };
  }
};

export const signOut = async () => {
  try {
    if (!supabase?.auth?.signOut) {
      return { error: { message: 'Supabase authentication is not available' } };
    }
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (err) {
    return { error: { message: err?.message || '登出失败' } };
  }
};

export const getCurrentUser = async () => {
  try {
    // 只在客户端执行
    if (typeof window === 'undefined' || !supabase?.auth?.getUser) {
      return null;
    }
    const { data } = await supabase.auth.getUser();
    return data?.user || null;
  } catch (err) {
    console.warn('Failed to get current user:', err);
    return null;
  }
};

export const onAuthStateChange = (callback) => {
  try {
    if (!supabase?.auth?.onAuthStateChange) {
      // 返回一个模拟的订阅对象
      return { data: { unsubscribe: () => {} } };
    }
    return supabase.auth.onAuthStateChange(callback);
  } catch (err) {
    console.warn('Failed to set up auth state change listener:', err);
    // 返回一个模拟的订阅对象
    return { data: { unsubscribe: () => {} } };
  }
};