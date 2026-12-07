import React, { useRef, useState } from 'react';
import { ArrowRight, Boxes, Check, ClipboardCheck, Clock3, Mail, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { awaitsApproval } from '../utils/dailyWork';

const requestTypes = {
  draft: {
    label: 'Email draft', icon: Mail, tone: 'violet', approveLabel: 'Approve draft',
    next: 'Approval clears the draft for manual follow-up. The salesperson sends the message.'
  },
  purchase: {
    label: 'Purchase request', icon: Boxes, tone: 'amber', approveLabel: 'Approve purchase',
    next: 'Approval saves a purchase order. Record the delivery in Inventory when all units arrive.'
  },
  other: {
    label: 'Other request', icon: ClipboardCheck, tone: 'blue', approveLabel: 'Approve request',
    next: 'Approval records your decision on this request.'
  }
};

const filters = [
  ['all', 'All requests'],
  ['draft', 'Email drafts'],
  ['purchase', 'Purchases'],
  ['other', 'Other']
];

function requestType(task) {
  if (task.follow_up_draft) return 'draft';
  if (task.agent_key === 'inventory_forecasting' || task.agent_label === 'Inventory Forecasting') return 'purchase';
  return 'other';
}

function requestTitle(task) {
  return task.title?.replace(/^Approval needed:\s*/i, '') || 'Approval request';
}

function dueDate(task) {
  return typeof task.due_date === 'string' ? task.due_date.replace(/^Due\s+/i, '') : '';
}

export default function Approvals() {
  const { company, companyLabel, entities, approveTask, rejectTask, showToast } = useApp();
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [deciding, setDeciding] = useState(null);
  const review = useRef(null);

  const tasks = (entities.Task || []).filter((task) => awaitsApproval(task, company));
  const visibleTasks = filter === 'all' ? tasks : tasks.filter((task) => requestType(task) === filter);
  const selected = visibleTasks.find((task) => task.id === selectedId) || visibleTasks[0];
  const type = selected && requestTypes[requestType(selected)];
  const SelectedIcon = type?.icon;

  function selectTask(id) {
    setSelectedId(id);
    if (window.matchMedia('(max-width: 780px)').matches) {
      review.current?.scrollIntoView({ block: 'start' });
    }
    review.current?.focus({ preventScroll: true });
  }

  async function decide(action) {
    if (!selected || deciding) return;
    setDeciding(action);
    try {
      if (action === 'reject') {
        await rejectTask(selected.id);
        return;
      }
      const result = await approveTask(selected.id, selected);
      if (result?.draftApproved) {
        showToast({ title: 'Draft approved for manual follow-up' });
      } else if (result?.purchaseOrder) {
        showToast({ title: 'Purchase order approved', description: 'Record the delivery in Inventory once all units arrive.' });
      } else {
        showToast({ title: 'Request approved', description: result?.closedLoopAction });
      }
    } catch (error) {
      showToast({ title: 'Decision could not be saved', description: error.message, variant: 'destructive' });
    } finally {
      setDeciding(null);
    }
  }

  return (
    <div className="approvals-page space-y-5">
      <header className="automation-hero approvals-hero">
        <div>
          <h1>Approvals</h1>
          <p>{companyLabel} · Review each request before you decide.</p>
        </div>
        <div className="approvals-total">
          <ClipboardCheck size={21} aria-hidden="true" />
          <div>
            <strong>{tasks.length}</strong>
            <span>{tasks.length === 1 ? 'Request' : 'Requests'} awaiting approval</span>
          </div>
        </div>
      </header>

      <div className="approvals-layout">
        <section className="today-panel approvals-queue" aria-labelledby="approval-list">
          <h2 id="approval-list">Review queue</h2>
          <div className="approvals-filters" role="group" aria-label="Filter requests">
            {filters.map(([key, label]) => (
              <button type="button" key={key} aria-pressed={filter === key} disabled={deciding !== null} onClick={() => {
                setFilter(key);
                setSelectedId(null);
              }}>
                {label}
              </button>
            ))}
          </div>
          {visibleTasks.length ? (
            <ul className="approvals-items">
              {visibleTasks.map((task) => {
                const itemType = requestTypes[requestType(task)];
                const Icon = itemType.icon;
                return (
                  <li key={task.id}>
                    <button type="button" aria-current={selected?.id === task.id ? 'true' : undefined}
                      disabled={deciding !== null} onClick={() => selectTask(task.id)}>
                      <span className="today-work-icon" data-tone={itemType.tone}><Icon size={17} aria-hidden="true" /></span>
                      <span className="approvals-item-text">
                        <strong>{requestTitle(task)}</strong>
                        <small>{itemType.label}{dueDate(task) && ` · Due ${dueDate(task)}`}</small>
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="approvals-empty">{tasks.length ? 'No requests match this filter.' : 'No requests are waiting for approval.'}</p>
          )}
        </section>

        <section className="today-panel approvals-review" ref={review} tabIndex={-1} aria-labelledby="approval-detail-title">
          {selected ? (
            <>
              <header>
                <span className="today-work-icon" data-tone={type.tone}><SelectedIcon size={20} aria-hidden="true" /></span>
                <div>
                  <p>{type.label}</p>
                  <h2 id="approval-detail-title">{requestTitle(selected)}</h2>
                </div>
              </header>
              {dueDate(selected) && (
                <p className="approvals-due"><Clock3 size={15} aria-hidden="true" />Due {dueDate(selected)}</p>
              )}
              {selected.follow_up_draft ? (
                <div className="approval-message">
                  <h3>{selected.follow_up_draft.subject || selected.description}</h3>
                  <p>{selected.follow_up_draft.body}</p>
                </div>
              ) : selected.description && <p className="approval-description">{selected.description}</p>}
              <p className="approval-next">{type.next}</p>
              <div className="approvals-actions">
                <button type="button" className="btn-secondary" disabled={deciding !== null} onClick={() => decide('reject')}>
                  <X size={16} aria-hidden="true" />{deciding === 'reject' ? 'Rejecting…' : 'Reject request'}
                </button>
                <button type="button" className="btn-primary" disabled={deciding !== null} onClick={() => decide('approve')}>
                  <Check size={16} aria-hidden="true" />{deciding === 'approve' ? 'Approving…' : type.approveLabel}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 id="approval-detail-title">Request details</h2>
              <p className="approvals-empty">Request details will appear here when there is something to review.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
