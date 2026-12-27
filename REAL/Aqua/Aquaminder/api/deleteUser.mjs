import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    res.status(500).json({ error: 'Missing Supabase environment variables' });
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

  const { user_id } = req.body || {};
  if (!user_id) {
    res.status(400).json({ error: 'Missing user_id' });
    return;
  }

  try {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
    const { data: { user: caller } } = token ? await supabase.auth.getUser(token) : { data: {} };
    if (!caller) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { data: profile } = await supabase.from('users').select('role').eq('user_id', caller.id).single();
    // 2 = Manager, the only role UserMenu.tsx shows the delete button to
    if (profile?.role !== 2) {
      res.status(403).json({ error: 'Only managers can delete users' });
      return;
    }

    const { error } = await supabase.auth.admin.deleteUser(user_id);
    if (error) {
      console.error('Supabase Auth error:', error);
      res.status(500).json({ error: error.message, details: error });
      return;
    }
    res.status(200).json({ success: true });
  } catch (e) {
    console.error('Unexpected error:', e);
    res.status(500).json({ error: 'Unexpected error', details: e instanceof Error ? e.message : e });
  }
}
