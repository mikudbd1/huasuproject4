import { NextResponse } from 'next/server';
import { supabase } from '../../../utils/supabaseClient';

// 获取帖子列表
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const section = searchParams.get('section');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    
    // 构建查询
    let query = supabase.from('posts').select('*');
    
    // 添加过滤条件
    if (category) query = query.eq('category', category);
    if (section) query = query.eq('section', section);
    
    // 添加分页和排序
    query = query.order('created_at', { ascending: false })
      .limit(limit)
      .offset(offset);
    
    const { data, error, count } = await query;
    
    if (error) throw error;
    
    return NextResponse.json({
      success: true, 
      data,
      meta: {
        total: count,
        page,
        pages: Math.ceil(count / limit),
      }
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 创建新帖子
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, content, author_id, author_name, category, section, tags = [], images = [], is_points_locked = false, points_required = 0 } = body;
    
    // 验证必填字段
    if (!title || !content || !author_id || !category || !section) {
      return NextResponse.json({ success: false, error: '缺少必填字段' }, { status: 400 });
    }
    
    const { data, error } = await supabase.from('posts').insert({
      title,
      content,
      author_id,
      author_name,
      category,
      section,
      tags,
      images,
      is_points_locked,
      points_required,
    }).select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// 更新帖子
export async function PUT(request) {
  try {
    const body = await request.json();
    const { postId, title, content, tags, images } = body;
    
    // 准备更新数据
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (tags !== undefined) updateData.tags = tags;
    if (images !== undefined) updateData.images = images;
    
    const { data, error } = await supabase
      .from('posts')
      .update(updateData)
      .eq('id', postId)
      .select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// 删除帖子
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    
    if (!postId) {
      return NextResponse.json({ success: false, error: '缺少postId' }, { status: 400 });
    }
    
    const { data, error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);
    
    if (error) throw error;
    
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}