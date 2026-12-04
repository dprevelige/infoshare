/*
 * Users Block
 * Renders a JSON sheet feed as a table.
 * Defaults to /data/amd-users.json; an authored link in the block overrides it.
 */

const DEFAULT_SOURCE = '/data/amd-users.json';

function toLabel(key) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

function buildTable(rows) {
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))]
    .filter((key) => !key.startsWith(':'));

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  columns.forEach((key) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = toLabel(key);
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  rows.forEach((row) => {
    const tr = document.createElement('tr');
    columns.forEach((key) => {
      const td = document.createElement('td');
      const value = row[key] ?? '';
      if (!String(value).trim()) {
        td.className = 'users-empty';
        td.textContent = /assign/i.test(key) ? 'Unassigned' : '—';
      } else if (key.toLowerCase().includes('email')) {
        const a = document.createElement('a');
        a.href = `mailto:${value}`;
        a.textContent = value;
        td.append(a);
      } else {
        td.textContent = value;
      }
      tr.append(td);
    });
    tbody.append(tr);
  });

  const caption = document.createElement('caption');
  caption.textContent = `${rows.length} ${rows.length === 1 ? 'user' : 'users'}`;

  table.append(caption, thead, tbody);
  return table;
}

function showMessage(block, text) {
  const p = document.createElement('p');
  p.className = 'users-message';
  p.textContent = text;
  block.replaceChildren(p);
}

export default async function decorate(block) {
  const link = block.querySelector('a[href]');
  const source = link ? link.href : DEFAULT_SOURCE;

  let data;
  try {
    const resp = await fetch(source);
    if (!resp.ok) throw new Error(resp.status);
    ({ data } = await resp.json());
  } catch {
    showMessage(block, 'Unable to load users.');
    return;
  }

  if (!Array.isArray(data) || !data.length) {
    showMessage(block, 'No users found.');
    return;
  }

  block.replaceChildren(buildTable(data));
}
