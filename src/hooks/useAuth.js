'use client';
import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, onAuthStateChange, signIn as supabaseSignIn, signUp as supabaseSignUp, signOut as supabaseSignOut } from '../utils/supabaseClient';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 初始化认证状态
  useEffect(() => {
    // 确保只在客户端环境执行
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.warn('Failed to get current user:', err);
        setError(err?.message || '获取用户信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();

    // 监听认证状态变化
    try {
      const { data: subscription } = onAuthStateChange((event, session) => {
        setUser(session?.user || null);
      });

      return () => {
        // 清理订阅
        if (subscription?.unsubscribe) {
          subscription.unsubscribe();
        }
      };
    } catch (err) {
      console.warn('Failed to set up auth state change listener:', err);
    }
  }, []);

  // 登录
  const signIn = useCallback(async (username, password) => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabaseSignIn(username, password);
      if (error) throw error;
      setUser(data.user);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // 注册
  const signUp = useCallback(async (username, password, answer) => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabaseSignUp(username, password, answer);
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // 登出
  const signOut = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { error } = await supabaseSignOut();
      if (error) throw error;
      setUser(null);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // 检查用户权限
  const hasPermission = useCallback((requiredRole) => {
    if (!user) return false;
    
    // 角色优先级: admin > moderator > user
    const roleHierarchy = {
      admin: 3,
      moderator: 2,
      user: 1,
    };
    
    const userRoleLevel = roleHierarchy[user.user_metadata?.role || 'user'] || 1;
    const requiredRoleLevel = roleHierarchy[requiredRole] || 1;
    
    return userRoleLevel >= requiredRoleLevel;
  }, [user]);

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    hasPermission,
  };
};