import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const resend = new Resend(process.env.RESEND_API_KEY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const escapeHtml = (value) =>
  String(value ?? '-').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { akuarium_id, penyakit_id, jumlah_ikan_sakit, disease_name } = req.body || {};
  try {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
    const { data: { user: caller } } = token ? await supabase.auth.getUser(token) : { data: {} };
    if (!caller) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    // The name comes from the database, so a caller cannot sign as someone else
    const { data: profile } = await supabase.from('users').select('username').eq('user_id', caller.id).single();
    if (!profile) {
      return res.status(403).json({ error: 'Unknown user' });
    }

    const { data: managers, error } = await supabase
      .from('users')
      .select('user_id, username')
      .eq('role', 2);
    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: error.message });
    }
    if (!managers || managers.length === 0) {
      console.warn('No managers found.');
      return res.status(200).json({ message: 'No managers found.' });
    }
    const templatePath = path.join(__dirname, 'notify-managers.html');
    let templateHtml;
    try {
      templateHtml = fs.readFileSync(templatePath, 'utf8');
    } catch (e) {
      console.error('Failed to read notify-managers.html:', e);
      return res.status(500).json({ error: 'Failed to read notify-managers.html', details: String(e) });
    }
    templateHtml = templateHtml
      .replace(/\{\{diseaseName\}\}/g, () => escapeHtml(disease_name || penyakit_id))
      .replace(/\{\{akuariumId\}\}/g, () => escapeHtml(akuarium_id))
      .replace(/\{\{jumlahIkanSakit\}\}/g, () => escapeHtml(jumlah_ikan_sakit))
      .replace(/\{\{addedBy\}\}/g, () => escapeHtml(profile.username));
    const subject = 'Aquaminder: Penykakit ditambahkan ke Aquarium';
    for (const manager of managers) {
      let email = null;
      try {
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(manager.user_id);
        if (userError) throw userError;
        email = userData?.user?.email;
      } catch (e) {
        console.error('Failed to fetch email for manager', manager.user_id, e);
        continue;
      }
      if (!email) continue;
      try {
        await resend.emails.send({
          from: 'reminder@aquaminder.live',
          to: email,
          subject,
          html: templateHtml,
        });
      } catch (e) {
        console.error('Failed to send to', email, e);
      }
    }
    res.status(200).json({ message: 'Notification sent to managers.' });
  } catch (err) {
    console.error('Handler error:', err);
    res.status(500).json({ error: 'Internal server error', details: String(err) });
  }
}
