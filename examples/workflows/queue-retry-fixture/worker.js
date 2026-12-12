// Synthetic candidate: the broker may redeliver an unacknowledged job.
export async function onJob(job, { ledger, send, queue }) {
  if (await ledger.has(job.id)) return queue.ack(job.id);

  await send(job);
  await ledger.markSent(job.id);
  return queue.ack(job.id);
}
