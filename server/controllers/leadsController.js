const { v4: uuidv4 } = require('uuid');
const supabase = require('../services/supabase');
const { classifyLead } = require('../services/ai');
const { sendLeadEmail } = require('../services/email');

async function createLead(req, res) {
  try {
    const { name, email, phone, company, requirement } = req.body;

    if (!name || !email || !phone || !requirement) {
      return res.status(400).json({ error: 'Name, email, phone, and requirement are required' });
    }

    const { category, priority } = await classifyLead(requirement);
    const trackingToken = uuidv4();
    const now = new Date().toISOString();

    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        name,
        email,
        phone,
        company: company || null,
        requirement,
        category,
        priority,
        created_at: now,
      })
      .select()
      .single();

    if (leadError) {
      console.error('Supabase lead insert error:', leadError);
      return res.status(500).json({ error: 'Failed to save lead', details: leadError.message });
    }

    const { error: eventError } = await supabase.from('email_events').insert({
      lead_id: lead.id,
      email_sent: false,
      email_opened: false,
      link_clicked: false,
      sent_at: now,
      tracking_token: trackingToken,
    });

    if (eventError) {
      console.error('Supabase email_events insert error:', eventError);
      return res.status(500).json({ error: 'Failed to create email event', details: eventError.message });
    }

    let emailResult = { sent: false };
    try {
      emailResult = await sendLeadEmail({ name, email, requirement, trackingToken });

      if (emailResult.sent) {
        await supabase
          .from('email_events')
          .update({ email_sent: true })
          .eq('tracking_token', trackingToken);
      }
    } catch (emailErr) {
      console.error('Email send error:', emailErr.message);
      emailResult = { sent: false, reason: emailErr.message };
    }

    return res.status(201).json({
      success: true,
      message: 'Lead submitted successfully',
      lead: {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        category: lead.category,
        priority: lead.priority,
      },
      emailSent: emailResult.sent,
    });
  } catch (err) {
    console.error('createLead error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { createLead };
