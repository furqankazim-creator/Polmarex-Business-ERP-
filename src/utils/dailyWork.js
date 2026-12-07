export function isInCompany(record, company) {
  return company === 'all' || !record.business_unit || record.business_unit === company;
}

export function needsFollowUp(customer) {
  return ['at_risk', 'inactive'].includes(customer.segment) &&
    customer.consent_marketing === true && !customer.unsubscribed;
}

export function needsStockReview(record) {
  if (['low', 'out', 'low_stock', 'out_of_stock'].includes(record.stock_status)) return true;
  if (record.available == null) return false;
  return Number(record.available) === 0 ||
    (record.reorder_point != null && Number(record.available) <= Number(record.reorder_point));
}

export function awaitsDelivery(order, company) {
  return order.status === 'awaiting_receipt' &&
    (company === 'all' || order.business_unit === company);
}

export function awaitsApproval(task, company) {
  return task.approval_status === 'pending' && isInCompany(task, company);
}
