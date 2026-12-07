import React from 'react';
import {
  ArrowRight, BarChart3, Building2, ClipboardCheck, Mail, MessageSquare, PackageCheck,
  PackageSearch, ShoppingCart
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { awaitsApproval, awaitsDelivery, isInCompany, needsFollowUp, needsStockReview } from '../utils/dailyWork';

const currency = new Intl.NumberFormat('en-CA', {
  style: 'currency', currency: 'CAD', maximumFractionDigits: 0
});
const shortDate = new Intl.DateTimeFormat('en-CA', {
  month: 'short', day: 'numeric', timeZone: 'UTC'
});

export default function Today() {
  const { company, companyLabel, entities, navigate } = useApp();
  const enquiries = (entities.Lead || []).filter((lead) => isInCompany(lead, company) && lead.status === 'new').length;
  const followUps = (entities.Customer || []).filter((customer) => isInCompany(customer, company) && needsFollowUp(customer)).length;
  const lowStock = (entities.InventoryRecord || []).filter((record) => isInCompany(record, company) && needsStockReview(record)).length;
  const deliveries = (entities.PurchaseOrder || []).filter((order) => awaitsDelivery(order, company)).length;
  const approvals = (entities.Task || []).filter((task) => awaitsApproval(task, company));
  const orders = (entities.Order || [])
    .filter((order) => isInCompany(order, company) && typeof order.order_date === 'string' && Number.isFinite(Date.parse(order.order_date.slice(0, 10))) && order.status !== 'cancelled')
    .sort((a, b) => b.order_date.localeCompare(a.order_date));
  const totalsByDay = new Map();
  for (const order of orders) {
    const day = order.order_date.slice(0, 10);
    totalsByDay.set(day, (totalsByDay.get(day) || 0) + (Number(order.total) || 0));
  }
  const orderDays = [...totalsByDay].slice(0, 7).reverse();
  const orderValue = orderDays.reduce((total, [, value]) => total + value, 0);
  const maximum = Math.max(1, ...orderDays.map(([, value]) => value));

  const work = [
    { title: 'New enquiries', count: enquiries, empty: 'No new enquiries', action: 'Review enquiries', path: '/leads/new', icon: MessageSquare, tone: 'blue' },
    { title: 'Customer follow-ups', count: followUps, empty: 'No eligible customers need a check-in', action: 'Review follow-ups', path: '/customers/follow-ups', icon: Mail, tone: 'violet' },
    { title: 'Low or out of stock', count: lowStock, empty: 'No warehouse items to review', action: 'Review stock', path: '/inventory/low-stock', icon: PackageSearch, tone: 'amber' },
    { title: 'Orders awaiting delivery', count: deliveries, empty: 'No open purchase orders awaiting delivery', action: 'Record deliveries', path: '/inventory/deliveries', icon: PackageCheck, tone: 'teal' }
  ];

  return (
    <div className="today-dashboard">
      <header className="today-hero">
        <div className="today-intro">
          <span className="today-company"><Building2 size={15} aria-hidden="true" />{companyLabel}</span>
          <h1>Today</h1>
          <p>See what needs attention across sales, customers and inventory.</p>
          <button type="button" className="today-performance" onClick={() => navigate('/overview')}>
            <BarChart3 size={17} aria-hidden="true" />
            View performance
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <figure className="today-trend">
          <figcaption>
            <span>Order value</span>
            <strong>{currency.format(orderValue)}</strong>
            <small>{orderDays.length ? `Latest ${orderDays.length} order ${orderDays.length === 1 ? 'day' : 'days'} · CAD` : 'No orders for this company'}</small>
          </figcaption>
          {orderDays.length > 0 && (
            <ul className="today-bars" aria-label="Daily order values">
              {orderDays.map(([day, value], index) => {
                const date = shortDate.format(new Date(day));
                return (
                  <li key={day} title={`${date}: ${currency.format(value)}`}>
                    <span className="today-bar-value">{currency.format(value)}</span>
                    <span aria-hidden="true" className="today-bar" data-latest={index === orderDays.length - 1} style={{ '--bar-height': `${Math.max(4, value / maximum * 100)}%` }} />
                    <span className="today-bar-date">{date}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </figure>
      </header>

      <section aria-labelledby="today-priority" className="today-section">
        <h2 id="today-priority">Work that needs attention</h2>
        <div className="today-work-grid">
          {work.map(({ title, count, empty, action, path, icon: Icon, tone }) => (
            <article key={path} className="today-work-card">
              <span className="today-work-icon" data-tone={tone}><Icon size={20} aria-hidden="true" /></span>
              <strong className="today-count">{count}</strong>
              <h3>{title}</h3>
              {count === 0 && <p>{empty}</p>}
              <button type="button" className="today-action" onClick={() => navigate(path)}>
                {action}<ArrowRight size={16} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      <div className="today-details">
        <section className="today-panel" aria-labelledby="today-approvals">
          <header>
            <span className="today-work-icon" data-tone="violet"><ClipboardCheck size={19} aria-hidden="true" /></span>
            <div>
              <h2 id="today-approvals">Approvals</h2>
              <p>{approvals.length === 1 ? '1 request awaiting approval' : `${approvals.length} requests awaiting approval`}</p>
            </div>
          </header>
          <ul className="today-list">
            {approvals.slice(0, 3).map((task) => (
              <li key={task.id}><span>{task.title?.replace(/^Approval needed:\s*/i, '') || 'Approval request'}</span></li>
            ))}
          </ul>
          <button type="button" className="today-action" onClick={() => navigate('/approvals')}>
            Open approvals<ArrowRight size={16} aria-hidden="true" />
          </button>
        </section>

        <section className="today-panel" aria-labelledby="today-orders">
          <header>
            <span className="today-work-icon" data-tone="teal"><ShoppingCart size={19} aria-hidden="true" /></span>
            <div>
              <h2 id="today-orders">Recent orders</h2>
              <p>{orders.length ? 'Latest orders for this company view' : 'No orders for this company view'}</p>
            </div>
          </header>
          <ul className="today-list">
            {orders.slice(0, 3).map((order) => (
              <li key={order.id}>
                <span>{order.customer || order.order_number}</span>
                <strong>{currency.format(Number(order.total) || 0)}</strong>
              </li>
            ))}
          </ul>
          <button type="button" className="today-action" onClick={() => navigate('/orders')}>
            View orders<ArrowRight size={16} aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  );
}
