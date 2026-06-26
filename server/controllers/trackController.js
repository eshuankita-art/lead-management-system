const supabase = require('../services/supabase');

const TRANSPARENT_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

async function trackOpen(req, res) {
  try {
    const { token } = req.params;

    const { data: event } = await supabase
      .from('email_events')
      .select('id, email_opened')
      .eq('tracking_token', token)
      .single();

    if (event && !event.email_opened) {
      await supabase
        .from('email_events')
        .update({ email_opened: true, opened_at: new Date().toISOString() })
        .eq('tracking_token', token);
    }

    res.set({
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    });
    return res.send(TRANSPARENT_GIF);
  } catch (err) {
    console.error('trackOpen error:', err);
    res.set('Content-Type', 'image/gif');
    return res.send(TRANSPARENT_GIF);
  }
}

async function trackClick(req, res) {
  try {
    const { token } = req.params;
    const redirect = req.query.redirect || 'https://yourwebsite.com';

    const { data: event } = await supabase
      .from('email_events')
      .select('id, link_clicked')
      .eq('tracking_token', token)
      .single();

    if (event && !event.link_clicked) {
      await supabase
        .from('email_events')
        .update({ link_clicked: true, clicked_at: new Date().toISOString() })
        .eq('tracking_token', token);
    }

    return res.redirect(302, redirect);
  } catch (err) {
    console.error('trackClick error:', err);
    return res.redirect(302, req.query.redirect || 'https://yourwebsite.com');
  }
}

module.exports = { trackOpen, trackClick };
