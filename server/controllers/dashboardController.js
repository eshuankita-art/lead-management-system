const supabase = require('../services/supabase');

async function getDashboard(req, res) {
  try {
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select(`
        id, name, email, phone, company, requirement, category, priority, created_at,
        email_events (
          email_sent, email_opened, link_clicked, sent_at, opened_at, clicked_at, tracking_token
        )
      `)
      .order('created_at', { ascending: false });

    if (leadsError) {
      console.error('Dashboard leads error:', leadsError);
      return res.status(500).json({ error: 'Failed to fetch dashboard data', details: leadsError.message });
    }

    const allEvents = (leads || []).flatMap((lead) => lead.email_events || []);
    const totalLeads = leads?.length || 0;
    const emailsSent = allEvents.filter((e) => e.email_sent).length;
    const emailsOpened = allEvents.filter((e) => e.email_opened).length;
    const linksClicked = allEvents.filter((e) => e.link_clicked).length;

    const openRate = emailsSent > 0 ? Math.round((emailsOpened / emailsSent) * 100) : 0;
    const clickRate = emailsSent > 0 ? Math.round((linksClicked / emailsSent) * 100) : 0;

    const recentLeads = (leads || []).slice(0, 10).map((lead) => ({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      company: lead.company,
      category: lead.category,
      priority: lead.priority,
      created_at: lead.created_at,
      email_events: lead.email_events || [],
    }));

    return res.json({
      totalLeads,
      emailsSent,
      emailsOpened,
      openRate,
      linksClicked,
      clickRate,
      recentLeads,
    });
  } catch (err) {
    console.error('getDashboard error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getDashboard };
