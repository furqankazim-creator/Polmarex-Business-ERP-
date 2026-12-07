import React, { useState } from 'react';
import { ArrowRight, Boxes, ClipboardCheck, HeartHandshake, Play, Target, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { awaitsApproval, isInCompany } from '../utils/dailyWork';

const helpers = [
  {
    key: 'lead_generation',
    name: 'New enquiries',
    label: 'Lead Generation',
    icon: Target,
    tone: 'blue',
    checks: 'Looks at enquiries already in the ERP and their priority scores.',
    result: 'Adds a follow-up suggestion to help you decide who to contact.',
    next: 'Open Enquiries, check the assigned salesperson, and follow up with the customer.'
  },
  {
    key: 'customer_retention',
    name: 'Customer follow-ups',
    label: 'Customer Retention',
    icon: HeartHandshake,
    tone: 'violet',
    checks: 'Looks for customers marked At risk or Inactive.',
    result: 'Suggests a customer to check in with.',
    next: 'Open Customers to draft a message. Review and approve it before sending it manually.'
  },
  {
    key: 'inventory_forecasting',
    name: 'Stock reorders',
    label: 'Inventory Forecasting',
    icon: Boxes,
    tone: 'amber',
    checks: 'Compares available stock with the reorder level for each warehouse item.',
    result: 'Suggests how many units to order.',
    next: 'Approve the purchase in Approvals. Record delivery in Inventory when all units arrive.'
  },
  {
    key: 'sales_intelligence',
    name: 'Sales visit planning',
    label: 'Sales Intelligence',
    icon: TrendingUp,
    tone: 'teal',
    checks: 'Starts with a salesperson record from the ERP.',
    result: 'Adds a suggested follow-up about territory visits or brand sales.',
    next: 'Open Sales Representatives to review actual sales and download a suggested visit plan.'
  }
];

const storefronts = [
  ['Premier Polmarex', 'www.premierpolmarex.ca'],
  ['MapleMart', 'www.maplemart.com'],
  ['NutroGusto', 'www.nutrogusto.com']
];

const runDate = new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium' });

export default function AIAgents() {
  const {
    company, companyLabel, entities, navigate, acceptRecommendation,
    dismissRecommendation, runAgents, simulateStorefrontWebhook, showToast
  } = useApp();
  const [activeTab, setActiveTab] = useState('suggestions');
  const [running, setRunning] = useState(null);
  const [demoStore, setDemoStore] = useState(null);

  const tasks = (entities.Task || []).filter((task) => awaitsApproval(task, company));
  const recommendations = (entities.AIRecommendation || []).filter((item) =>
    isInCompany(item, company) && ['open', 'new', 'pending'].includes(item.status)
  );
  const runs = entities.AgentRun || [];

  const run = async (helper) => {
    if (running) return;
    setRunning(helper?.key || 'all');
    try {
      const results = await runAgents(helper?.key);
      setActiveTab('history');
      const queued = results.filter((result) => result.task).length;
      showToast({
        title: helper ? `${helper.name} check complete` : 'Checks complete',
        description: queued ? `${queued} ${queued === 1 ? 'request is' : 'requests are'} ready to review.` : 'No new requests were created.'
      });
    } catch (error) {
      showToast({ title: 'Check could not finish', description: error.message, variant: 'destructive' });
    } finally {
      setRunning(null);
    }
  };

  const makeSampleEnquiry = async (storefront) => {
    setDemoStore(storefront);
    try {
      await simulateStorefrontWebhook(storefront);
      setActiveTab('suggestions');
    } catch (error) {
      showToast({ title: 'Sample enquiry could not be created', description: error.message, variant: 'destructive' });
    } finally {
      setDemoStore(null);
    }
  };

  return (
    <div className="automation-page space-y-5">
      <header className="automation-hero">
        <div>
          <h1>Automation</h1>
          <p>Run a check, review what the helper finds, and decide what to do next.</p>
        </div>
        <button type="button" className="today-performance" onClick={() => run()} disabled={running !== null}>
          <Play size={16} aria-hidden="true" />{running === 'all' ? 'Running all checks…' : 'Run all checks'}
        </button>
      </header>

      <section className="automation-grid" aria-label="ERP helpers">
        {helpers.map((helper) => {
          const Icon = helper.icon;
          const lastRun = runs.find((entry) => entry.agent_key === helper.key && Number.isFinite(Date.parse(entry.started_at)));
          const pending = tasks.filter((task) => task.agent_key === helper.key || task.agent_label === helper.label).length;

          return (
            <article className="today-panel automation-helper" key={helper.key}>
              <header>
                <span className="today-work-icon" data-tone={helper.tone}><Icon size={20} aria-hidden="true" /></span>
                <div>
                  <h2>{helper.name}</h2>
                  <p>{pending ? `${pending} awaiting approval` : 'No requests awaiting approval'}</p>
                </div>
              </header>
              <dl className="automation-steps">
                <div><dt>What it checks</dt><dd>{helper.checks}</dd></div>
                <div><dt>What it suggests</dt><dd>{helper.result}</dd></div>
                <div><dt>What you do</dt><dd>{helper.next}</dd></div>
              </dl>
              <footer>
                <p>{lastRun ? `Last recorded check · ${runDate.format(new Date(lastRun.started_at))}` : 'No checks recorded'}</p>
                <button type="button" className="btn-secondary" onClick={() => run(helper)} disabled={running !== null}
                  aria-label={`Run ${helper.name.toLowerCase()} check`}>
                  <Play size={14} aria-hidden="true" />{running === helper.key ? 'Running…' : 'Run check'}
                </button>
              </footer>
            </article>
          );
        })}
      </section>

      <section className="today-panel automation-approvals">
        <header>
          <span className="today-work-icon" data-tone="violet"><ClipboardCheck size={19} aria-hidden="true" /></span>
          <div>
            <h2>Approvals</h2>
            <p>{tasks.length} {tasks.length === 1 ? 'request' : 'requests'} awaiting review · {companyLabel}</p>
          </div>
        </header>
        <button type="button" className="btn-secondary" onClick={() => navigate('/approvals')}>
          Open approvals <ArrowRight size={15} aria-hidden="true" />
        </button>
      </section>

      <section className="today-panel" aria-labelledby="automation-activity">
        <header className="automation-activity-header">
          <h2 id="automation-activity">Activity</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Activity view">
            <button type="button" className={activeTab === 'suggestions' ? 'btn-primary' : 'btn-secondary'}
              aria-pressed={activeTab === 'suggestions'} onClick={() => setActiveTab('suggestions')}>Suggestions</button>
            <button type="button" className={activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}
              aria-pressed={activeTab === 'history'} onClick={() => setActiveTab('history')}>Check history</button>
          </div>
        </header>
        {activeTab === 'suggestions' ? (
          <ul className="automation-records">
            {recommendations.length === 0 && <li>No suggestions to review for {companyLabel.toLowerCase()}.</li>}
            {recommendations.map((item) => (
              <li key={item.id}>
                <h3>{item.title}</h3>
                <p>{item.suggested_action || item.recommended_action || item.description || item.detail}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-table-primary" onClick={() => acceptRecommendation(item.id)}>Accept suggestion</button>
                  <button type="button" className="btn-table" onClick={() => dismissRecommendation(item.id)}>Dismiss</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="automation-records">
            {runs.length === 0 && <li>No checks have been recorded.</li>}
            {runs.slice(0, 15).map((entry) => (
              <li key={entry.id}>
                <h3>{helpers.find((helper) => helper.key === entry.agent_key)?.name || entry.agent_name}</h3>
                <p>{entry.status === 'success' ? 'Completed' : entry.status} {Number.isFinite(Date.parse(entry.started_at)) && `· ${runDate.format(new Date(entry.started_at))}`}</p>
                {entry.summary && <p>{entry.summary}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="today-panel automation-demo">
        <summary>Try a sample storefront enquiry</summary>
        <p>Adds a sample lead to Enquiries so you can try the follow-up workflow.</p>
        <div className="flex flex-wrap gap-2">
          {storefronts.map(([name, domain]) => (
            <button key={domain} type="button" className="btn-secondary" disabled={demoStore !== null}
              onClick={() => makeSampleEnquiry(domain)}>{demoStore === domain ? 'Creating sample…' : name}</button>
          ))}
        </div>
      </details>
    </div>
  );
}
