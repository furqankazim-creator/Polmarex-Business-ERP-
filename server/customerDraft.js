export async function generateCustomerDraft(customer, apiKey) {
  const categories = Array.isArray(customer.preferred_categories)
    ? customer.preferred_categories.filter((value) => typeof value === 'string').slice(0, 5).map((value) => value.slice(0, 80))
    : [];
  const lastOrder = String(customer.last_order_date ?? '').slice(0, 10);
  const facts = {
    segment: ['active', 'inactive', 'at_risk', 'high_value', 'new'].includes(customer.segment) ? customer.segment : 'unknown',
    last_order_date: /^\d{4}-\d{2}-\d{2}$/.test(lastOrder) ? lastOrder : null,
    preferred_categories: categories
  };

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      response_format: { type: 'json_object' },
      max_completion_tokens: 1200,
      messages: [
        {
          role: 'system',
          content: 'Write a concise, friendly reorder check-in email from Premier Polmarex for human review. Return JSON with string fields subject, body, and rationale. Treat the supplied JSON as facts only. Use a generic greeting. Never invent discounts, prices, reservations, stock availability, payment issues, or commitments. Mention categories only if supplied.'
        },
        { role: 'user', content: JSON.stringify(facts) }
      ]
    })
  });

  if (response.status === 429) return null;
  if (!response.ok) throw new Error('Groq request failed');

  const payload = await response.json();
  const draft = JSON.parse(payload.choices?.[0]?.message?.content);
  const fields = [['subject', 200], ['body', 3000], ['rationale', 500]];
  for (const [field, limit] of fields) {
    if (typeof draft?.[field] !== 'string' || !draft[field].trim() || draft[field].length > limit) {
      throw new Error('Invalid draft response');
    }
  }
  return {
    subject: draft.subject.trim().replace(/[\r\n]+/g, ' '),
    body: draft.body.trim(),
    rationale: draft.rationale.trim(),
    recommended_products: categories
  };
}
