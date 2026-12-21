#!/usr/bin/env node
// entity-to-form.mjs: maps one Entity Manager entity (plus its column list) to two Atlas Forms
// schemas (Search+Results and Edit) bound to the generic entity API (/api/v1/entities/{entityName}).
// Dependency-free (Node 18+). DRY-RUN BY DEFAULT: prints JSON to stdout, writes nothing.
// Writes files only when --write is given. Never calls the network and never reads credentials.
//
// Usage:
//   node entity-to-form.mjs --entity entity.json [--sample list-response.json]
//        [--edit-form-id 31001] [--write --out ./out]
//
// entity.json: { entityName, displayName, primaryKey?, allowRead/Search/Insert/Update/Delete?,
//                columns?: [{ name, sqlType, nullable?, maxLength?, isPrimaryKey? }] }
// --sample: JSON of a /list or /search response (array of { fields: {...} } or { data: [...] });
//           used to infer columns when entity.json has no "columns".
// See Knowledge/EntityManagerAgent/field-type-mapping.md for the mapping rules.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const flag = (n) => args.includes(`--${n}`);

if (flag('help') || !opt('entity')) {
  console.error('Usage: node entity-to-form.mjs --entity entity.json [--sample list.json] [--edit-form-id N] [--write --out DIR]');
  process.exit(opt('entity') ? 0 : 2);
}

const STANDARD = new Set(['deleted', 'archived', 'lastmodifiedon', 'lastmodifiedby', 'createdon', 'createdby',
  'sourceappid', 'clientaccountid', 'appdomainid', 'datadomainid', 'datasegmentid', 'tenantid', 'resid']);
const ADMIN_ROLES = ['Admin', 'TenantSuperAdmin', 'PlatformSuperAdmin'];

const entity = JSON.parse(readFileSync(opt('entity'), 'utf8'));
let columns = entity.columns;
if (!columns || columns.length === 0) {
  if (!opt('sample')) fail('entity has no "columns"; pass --sample <list response JSON> or add columns (read the table DDL).');
  columns = inferColumns(JSON.parse(readFileSync(opt('sample'), 'utf8')), entity.primaryKey);
}
if (!entity.entityName) fail('entity.entityName (the route slug) is required.');

const pk = entity.primaryKey ?? columns.find((c) => c.isPrimaryKey)?.name ?? columns.find((c) => /ID$/.test(c.name))?.name;
if (!pk) fail('cannot determine the primary key column; set entity.primaryKey.');
const editFormID = opt('edit-form-id') ? Number(opt('edit-form-id')) : '__EDIT_FORM_ID__';
const api = `/api/v1/entities/${entity.entityName}`;
const title = entity.displayName ?? entity.entityName;
const visible = columns.filter((c) => !STANDARD.has(c.name.toLowerCase()));
const editable = visible.filter((c) => c.name !== pk && !c.isIdentity);
const allow = (k, d = true) => entity[k] ?? d;

const pkCol = columns.find((c) => c.name === pk);
if (pkCol && pkCol.sqlType && !/^(tiny|small|big)?int(eger)?$/i.test(pkCol.sqlType)) {
  console.error(`warning: primary key ${pk} is ${pkCol.sqlType}; the entity API routes use {id:int}, so Edit/Delete by key will not work.`);
}
if (!columns.some((c) => c.name === 'Deleted')) {
  console.error('warning: no Deleted column; the entity API delete is a soft delete and fails without it. Leave allowDelete off.');
}

const flags = { required: false, readonly: false, disabled: false, hidden: false };

function kindOf(c) {
  const t = String(c.sqlType ?? '').toLowerCase();
  const n = c.name.toLowerCase();
  if (t === 'bit' || t === 'boolean') return 'checkbox';
  if (/^(tiny|small|big)?int(eger)?$|decimal|numeric|float|real|money|number/.test(t)) return /ID$/.test(c.name) ? 'lookup' : 'number';
  if (t === 'date') return 'date';
  if (/^datetime|timestamp/.test(t)) return 'datetime';
  if (n.includes('email')) return 'email';
  if (n.includes('phone') || n.includes('mobile')) return 'tel';
  if (/char|text|string/.test(t)) return (c.maxLength === -1 || c.maxLength >= 500 || /(description|notes?|comments?|remarks)$/.test(n)) ? 'textarea' : 'text';
  return 'text'; // unknown type: text, and the procedure tells the agent to ask
}
const words = (name) => name.replace(/ID$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim() || name;
const gridType = (k) => (k === 'checkbox' ? 'toggle' : 'text');

const needsAsk = [];
function editControl(c, order) {
  const k = kindOf(c);
  const ctl = { id: c.name, type: k === 'lookup' ? 'number' : k, label: words(c.name), order, ...flags, required: c.nullable === false && k !== 'checkbox' };
  if (k === 'lookup') needsAsk.push(`${c.name}: looks like a foreign key; ask the user for the lookup entity and replace with a select bound via optionsSource (see create-entity-search-form@agent.md).`);
  if (!c.sqlType) needsAsk.push(`${c.name}: type unknown (inferred from sample); confirm.`);
  if (typeof c.maxLength === 'number' && c.maxLength > 0 && ['text', 'textarea', 'email', 'tel'].includes(k)) ctl.validation = { maxLength: c.maxLength };
  return ctl;
}

const editForm = {
  version: '1.0',
  metadata: { formID: `form-${entity.entityName}-edit`, title: `${title} - Edit`, code: `${slug(entity.entityName)}_edit_v1`, formContentStyle: 'input', numberOfColumns: 1 },
  controls: [
    { id: pk, type: 'number', label: 'ID', order: 0, required: false, readonly: true, disabled: false, hidden: true },
    ...editable.map((c, i) => editControl(c, i + 1)),
  ],
  styles: {},
};

const searchForm = {
  version: '1.0',
  metadata: { formID: `form-${entity.entityName}-search`, title: `${title} - Search`, code: `${slug(entity.entityName)}_search_results_v1`, hideSubmitButton: true, formContentStyle: 'data', searchOnLoad: true },
  sections: [
    { id: 'section-filters', title: 'Filters', order: 0, columns: 3 },
    { id: 'section-results', title, order: 1 },
  ],
  controls: [
    { id: 'filter-search', type: 'text', label: 'Search', sectionId: 'section-filters', order: 0, ...flags },
    ...(allow('allowInsert') ? [{
      id: 'add-new', type: 'button', label: `Add New ${title}`, sectionId: 'section-filters', order: 1, ...flags, gridPosition: { column: 1 },
      config: { requiredRoles: ADMIN_ROLES, createForm: { formId: editFormID, endpoint: api, method: 'POST', dataKey: 'data', auth: 'passport' } },
    }] : []),
    { id: 'search-submit', type: 'button', label: 'Search', sectionId: 'section-filters', order: 2, ...flags, gridPosition: { column: 3 } },
    { id: 'page-size', type: 'select', label: 'Page size', sectionId: 'section-results', order: 1, ...flags, hidden: true, defaultValue: '20' },
    { id: 'page-number', type: 'server-pagination', label: '', sectionId: 'section-results', order: 2, ...flags, defaultValue: 1,
      config: { resultsControlID: 'results-grid', totalControlID: 'total-count', pageSizeControlID: 'page-size', pageSizeOptions: [10, 20, 50, 100], defaultPageSize: 20 } },
    { id: 'total-count', type: 'text', label: 'Total', sectionId: 'section-results', order: 3, ...flags, readonly: true, hidden: true },
    { id: 'results-grid', type: 'grid', label: title, sectionId: 'section-results', order: 0, ...flags, config: { columns: gridColumns(), editFormID } },
  ],
  apiActions: [{
    id: `action-search-${slug(entity.entityName)}`, name: `Search ${title}`, trigger: 'search', endpoint: `${api}/search`, method: 'POST',
    payloadMapping: { 'filter-search': 'filters.SearchText', 'page-number': 'pageInfo.pageNumber', 'page-size': 'pageInfo.pageSize' },
    responseMapping: { 'results-grid': 'data', 'total-count': 'pageInfo.totalRecords', 'page-number': 'pageInfo.pageNumber', 'page-size': 'pageInfo.pageSize' },
    auth: 'passport', headers: {}, onSuccess: 'none', onError: 'none',
  }],
  styles: {},
};

function gridColumns() {
  const cols = visible.filter((c) => c.name !== pk).slice(0, 8).map((c) => ({
    id: lowerFirst(c.name), label: words(c.name), type: gridType(kindOf(c)), dataBinding: { fieldPath: `fields.${c.name}` },
  }));
  const rowKey = `{{row.fields.${pk}}}`;
  const link = (id, label, variant, action, extra = {}) => ({ id, label: '', type: 'link', link: { label, showAs: 'button', variant, ...extra, action } });
  if (allow('allowRead')) cols.push(link('_actionView', 'View', 'secondary', { kind: 'form', formId: editFormID, mode: 'view', dataRootPath: 'fields' }));
  if (allow('allowUpdate')) cols.push(link('_actionEdit', 'Edit', 'primary', { kind: 'form', formId: editFormID, mode: 'edit', dataRootPath: 'fields',
    saveEndpointTemplate: `${api}/${rowKey}`, saveMethod: 'PUT' }, { requiredRoles: ADMIN_ROLES }));
  if (allow('allowDelete', false)) {
    const label = cols[0] ? `{{row.fields.${visible.find((c) => c.name !== pk).name}}}` : rowKey;
    cols.push(link('_actionDelete', 'Delete', 'danger', { kind: 'delete', endpointTemplate: `${api}/${rowKey}`, method: 'DELETE',
      confirmMessage: `Delete "${label}"? This cannot be undone.` }, { requiredRoles: ADMIN_ROLES }));
  }
  return cols;
}

// Form Studio save bodies (BaseFormController: POST /api/v1/atlas/forms, body { metadata, data }; Schema is a JSON STRING).
// Same call the Form Studio designer makes (form.client.ts createForm). Search form: pass --edit-form-id (or replace
// __EDIT_FORM_ID__) first. DoesSupportWidget: only the Search form is offered in the App Studio Add panel.
const formRecord = (form, kind) => ({
  Name: `${title} - ${kind === 'search' ? 'Search' : 'Edit'}`,
  Title: title,
  Description: `${kind === 'search' ? 'Search, add, edit and delete' : 'Create and edit'} ${title}, bound to ${api}. Generated by EntityManagerAgent.`,
  FormCode: form.metadata.code,
  PrimaryUsage: kind,
  Schema: JSON.stringify(form),
  Enabled: true,
  DoesSupportWidget: kind === 'search',
  DisplayOrder: 10,
});
const createRequest = (form, kind) => ({
  method: 'POST', path: '/api/v1/atlas/forms', body: { data: formRecord(form, kind) },
  _note: 'Also send a "metadata" object { requestId, correlationId, timestamp, version: "1.0" } as the designer does. Read the new formID from the response id.id.',
});

const result = {
  _note: 'Generated by entity-to-form.mjs. Create the Edit form first, then set --edit-form-id (or replace __EDIT_FORM_ID__) in the Search form. Review needsAsk before saving.',
  entity: { entityName: entity.entityName, primaryKey: pk, api },
  needsAsk,
  forms: { edit: editForm, search: searchForm },
  requests: { createEdit: createRequest(editForm, 'edit'), createSearch: createRequest(searchForm, 'search') },
};

if (flag('write')) {
  const out = opt('out');
  if (!out) fail('--write needs --out DIR');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `${slug(entity.entityName)}.edit.form.json`), JSON.stringify(editForm, null, 2));
  writeFileSync(join(out, `${slug(entity.entityName)}.search.form.json`), JSON.stringify(searchForm, null, 2));
  console.error(`Wrote 2 form files to ${out} (not saved to the platform; saving is a separate, confirmed step).`);
} else {
  console.log(JSON.stringify(result, null, 2));
  console.error('DRY RUN: nothing written. Add --write --out DIR to write the two form files.');
}

function inferColumns(sample, primaryKey) {
  const rows = Array.isArray(sample) ? sample : (sample.data ?? sample.items ?? []);
  const first = rows.find((r) => r && (r.fields ?? r));
  if (!first) fail('sample contains no rows to infer columns from.');
  const rec = first.fields ?? first;
  return Object.entries(rec).map(([name, v]) => ({
    name, isPrimaryKey: name === primaryKey, nullable: true,
    sqlType: typeof v === 'boolean' ? 'bit' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'decimal')
      : typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) ? 'datetime' : typeof v === 'string' ? 'nvarchar' : undefined,
  }));
}
function slug(s) { return s.replace(/[^A-Za-z0-9]+/g, '_').toLowerCase(); }
function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function fail(m) { console.error(`error: ${m}`); process.exit(2); }
