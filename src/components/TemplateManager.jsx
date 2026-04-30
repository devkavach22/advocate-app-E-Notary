import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createTemplate, fetchTemplates, editTemplate,
  removeTemplate, clearTemplateToast,
} from '../store/templateSlice';
import DocumentEditor from './DocumentEditor';

const FIELD_TYPES = [
  { label: 'Text', value: 'text' },
  { label: 'Textarea', value: 'textarea' },
  { label: 'Date', value: 'date' },
  { label: 'Number', value: 'number' },
  { label: 'Image Upload', value: 'file' },
  { label: 'Dropdown', value: 'dropdown' },
];

const emptyField = () => ({
  _key: Date.now() + Math.random(),
  fieldName: '',
  fieldType: 'text',
  required: false,
  placeholder: '',
  options: '',
});

const emptyParty = () => ({
  _key: Date.now() + Math.random(),
  name: '',
  fields: [emptyField()],
});

function Section({ label, hint, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</p>
        {hint && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Label({ children, optional }) {
  return (
    <label className="block text-sm text-gray-600 mb-1.5">
      {children}
      {optional && <span className="text-gray-400 text-xs ml-1">(optional)</span>}
    </label>
  );
}

function Inp({ className = '', ...props }) {
  return (
    <input {...props}
      className={`w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-800
        placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-400
        transition bg-white ${className}`}
    />
  );
}

function Sel({ className = '', children, ...props }) {
  return (
    <select {...props}
      className={`w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-800
        focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-400
        transition bg-white appearance-none cursor-pointer ${className}`}>
      {children}
    </select>
  );
}

function ChevronDown() {
  return (
    <svg className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
      fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

/* ── Party Field Builder ───────────────────────────────── */
function PartyFieldBuilder({ party, onChange, onRemove, canRemove }) {
  const addField = () => onChange({ ...party, fields: [...party.fields, emptyField()] });
  const removeField = (key) => onChange({ ...party, fields: party.fields.filter((f) => f._key !== key) });
  const updateField = (key, k, v) =>
    onChange({ ...party, fields: party.fields.map((f) => f._key === key ? { ...f, [k]: v } : f) });

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div className="w-7 h-7 rounded-lg bg-gray-800 flex items-center justify-center text-white text-xs font-bold shrink-0">
          {party.name?.[0] || 'P'}
        </div>
        <input
          value={party.name}
          onChange={(e) => onChange({ ...party, name: e.target.value })}
          placeholder="e.g. Seller, Buyer, Witness, Landlord, Tenant"
          className="flex-1 bg-transparent text-sm font-semibold text-gray-800 focus:outline-none placeholder-gray-400"
        />
        {canRemove && (
          <button type="button" onClick={onRemove}
            className="text-gray-400 hover:text-red-500 transition text-xs font-medium px-2 py-1 rounded-lg hover:bg-red-50">
            Remove
          </button>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div className="hidden sm:grid sm:grid-cols-[1fr_160px_130px_36px] gap-3 mb-1 px-1">
          <p className="text-xs text-gray-400">Field Name</p>
          <p className="text-xs text-gray-400">Field Type</p>
          <p className="text-xs text-gray-400">Required</p>
          <span />
        </div>
        {party.fields.map((field) => (
          <div key={field._key} className="bg-gray-50 rounded-xl p-3 space-y-2 sm:space-y-0 sm:bg-transparent sm:p-0 sm:grid sm:grid-cols-[1fr_160px_130px_36px] sm:gap-3 sm:items-start">
            <div>
              <Inp placeholder="Field name..."
                value={field.fieldName}
                onChange={(e) => updateField(field._key, 'fieldName', e.target.value)} />
              <Inp placeholder="Placeholder text (optional)"
                className="mt-2 text-xs py-2"
                value={field.placeholder}
                onChange={(e) => updateField(field._key, 'placeholder', e.target.value)} />
              {field.fieldType === 'dropdown' && (
                <Inp placeholder="Options: Yes, No, Maybe (comma separated)"
                  className="mt-2 text-xs py-2"
                  value={field.options}
                  onChange={(e) => updateField(field._key, 'options', e.target.value)} />
              )}
            </div>
            <div className="relative">
              <label className="block text-xs text-gray-400 mb-1 sm:hidden">Field Type</label>
              <Sel value={field.fieldType} onChange={(e) => updateField(field._key, 'fieldType', e.target.value)}>
                {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Sel>
              <ChevronDown />
            </div>
            <div className="flex items-center justify-between sm:contents">
              <label className="flex items-center gap-2 cursor-pointer select-none sm:pt-2.5">
                <input type="checkbox" checked={field.required}
                  onChange={(e) => updateField(field._key, 'required', e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 accent-gray-800 cursor-pointer" />
                <span className="text-sm text-gray-600">Required</span>
              </label>
              <button type="button" onClick={() => removeField(field._key)}
                className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-xl
                  text-gray-400 hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition text-lg font-bold sm:mt-0.5">
                ×
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addField}
          className="mt-2 flex items-center gap-2 border border-dashed border-gray-300 rounded-xl px-4 py-2 text-xs
            text-gray-500 hover:bg-gray-50 hover:border-gray-400 transition font-medium w-full justify-center">
          + Add Field to {party.name || 'this party'}
        </button>
      </div>
    </div>
  );
}

/* ── Template Builder Form ─────────────────────────────── */
function TemplateForm({ initial, onSave, onCancel, saving, practiceAreas, categories, isEditing }) {
  // practiceAreas = ["Criminal"]  — from login response
  // categories    = ["Cyber Crime", "Cheque Bounce"] — from login response

  const defaultGroup = initial?.practiceAreaGroup || initial?.practiceArea || practiceAreas[0] || '';

  const [info, setInfo] = useState({
    practiceAreaGroup: defaultGroup,
    practiceArea:      initial?.practiceArea || '',
    title:             initial?.title        || initial?.name || '',
    description:       initial?.description  || '',
  });

  const normaliseFields = (raw) => {
    if (!raw?.length) return [emptyField()];
    return raw.map((f) => ({
      _key: f._id || Date.now() + Math.random(),
      fieldName: f.fieldName || '',
      fieldType: f.fieldType || 'text',
      required: f.required ?? false,
      placeholder: f.placeholder || '',
      options: Array.isArray(f.options) ? f.options.join(', ') : (f.options || ''),
    }));
  };

  const normaliseParties = (raw) => {
    if (!raw?.length) return [];
    return raw.map((p, i) => ({
      _key: p._key || Date.now() + Math.random() + i,
      name: p.partyName || p.name || `Party ${i + 1}`,
      fields: normaliseFields(p.fields),
    }));
  };

  const [fields, setFields] = useState(() => normaliseFields(initial?.fields));
  const [parties, setParties] = useState(() => normaliseParties(initial?.parties));
  const [draftContent, setDraftContent] = useState(initial?.templateLayout || initial?.draftContent || '');

  const setInfoField = (k, v) => setInfo((p) => ({ ...p, [k]: v }));
  const addField = () => setFields((p) => [...p, emptyField()]);
  const removeField = (key) => setFields((p) => p.filter((f) => f._key !== key));
  const updateField = (key, k, v) =>
    setFields((p) => p.map((f) => f._key === key ? { ...f, [k]: v } : f));

  const addParty = () => setParties((p) => [...p, emptyParty()]);
  const removeParty = (key) => setParties((p) => p.filter((pt) => pt._key !== key));
  const updateParty = (key, updated) => setParties((p) => p.map((pt) => pt._key === key ? updated : pt));

  const definedCount = fields.filter((f) => f.fieldName.trim()).length;

  const handleSave = () => {
    if (!info.title.trim()) return;
    const payload = {
      practiceArea: info.practiceAreaGroup,
      category:     info.practiceArea,
      title: info.title,
      description: info.description,
      templateLayout: draftContent,
      parties: parties.map((pt) => ({
        partyName: pt.name,
        fields: pt.fields
          .filter((f) => f.fieldName.trim())
          .map((f) => {
            const out = {
              fieldName: f.fieldName.trim(),
              fieldType: f.fieldType,
              required: f.required,
              placeholder: f.placeholder.trim(),
            };
            if (f.fieldType === 'dropdown' && f.options.trim()) {
              out.options = f.options.split(',').map((o) => o.trim()).filter(Boolean);
            }
            return out;
          }),
      })),
      fields: fields
        .filter((f) => f.fieldName.trim())
        .map((f) => {
          const out = {
            fieldName: f.fieldName.trim(),
            fieldType: f.fieldType,
            required: f.required,
            placeholder: f.placeholder.trim(),
          };
          if (f.fieldType === 'dropdown' && f.options.trim()) {
            out.options = f.options.split(',').map((o) => o.trim()).filter(Boolean);
          }
          return out;
        }),
    };
    onSave(payload);
  };

  const LeftPanel = (
    <div className={`space-y-4 ${!isEditing ? 'min-w-5xl' : ''}`}>
      <Section label="Template Info">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Practice Group — auto-selected from login, read-only display */}
            <div>
              <Label>Practice Group</Label>
              <div className="relative">
                <Sel value={info.practiceAreaGroup}
                  onChange={(e) => setInfoField('practiceAreaGroup', e.target.value)}>
                  {practiceAreas.length === 0 && <option value="">No groups available</option>}
                  {practiceAreas.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </Sel>
                <ChevronDown />
              </div>
            </div>
            {/* Practice Area (Category) — dropdown from login category */}
            <div>
              <Label>Practice Area (Category)</Label>
              <div className="relative">
                <Sel value={info.practiceArea}
                  onChange={(e) => setInfoField('practiceArea', e.target.value)}>
                  <option value="">Select area</option>
                  {categories.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </Sel>
                <ChevronDown />
              </div>
            </div>
          </div>
          <div>
            <Label>Template Title</Label>
            <Inp placeholder="e.g. Mutual Divorce Agreement"
              value={info.title} onChange={(e) => setInfoField('title', e.target.value)} />
          </div>
          <div>
            <Label optional>Description</Label>
            <textarea rows={2} placeholder="Describe when this template is used..."
              value={info.description} onChange={(e) => setInfoField('description', e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-800
                placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition bg-white resize-none" />
          </div>
        </div>
      </Section>

      <Section label="Parties" hint={parties.length > 0 ? `${parties.length} part${parties.length !== 1 ? 'ies' : 'y'}` : 'optional'}>
        <div className="space-y-4">
          {parties.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-2">No parties added. Click below to add a party.</p>
          )}
          {parties.map((party) => (
            <PartyFieldBuilder key={party._key} party={party}
              onChange={(updated) => updateParty(party._key, updated)}
              onRemove={() => removeParty(party._key)} canRemove />
          ))}
          <button type="button" onClick={addParty}
            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-300
              rounded-2xl px-4 py-3 text-sm text-gray-500 hover:bg-gray-50 hover:border-gray-400 transition font-medium">
            + Add Party
          </button>
        </div>
      </Section>

      <Section label="General Fields" hint={`${definedCount} field${definedCount !== 1 ? 's' : ''} defined`}>
        <div className="hidden sm:grid sm:grid-cols-[1fr_160px_130px_36px] gap-3 mb-2 px-1">
          <p className="text-xs text-gray-400">Field Name</p>
          <p className="text-xs text-gray-400">Field Type</p>
          <p className="text-xs text-gray-400">Required</p>
          <span />
        </div>
        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field._key} className="bg-gray-50 rounded-xl p-3 space-y-2 sm:space-y-0 sm:bg-transparent sm:p-0 sm:grid sm:grid-cols-[1fr_160px_130px_36px] sm:gap-3 sm:items-start">
              <div>
                <Inp placeholder="Field name..." value={field.fieldName}
                  onChange={(e) => updateField(field._key, 'fieldName', e.target.value)} />
                <Inp placeholder="Placeholder text (optional)" className="mt-2 text-xs py-2"
                  value={field.placeholder}
                  onChange={(e) => updateField(field._key, 'placeholder', e.target.value)} />
                {field.fieldType === 'dropdown' && (
                  <Inp placeholder="Options: Yes, No, Maybe (comma separated)" className="mt-2 text-xs py-2"
                    value={field.options}
                    onChange={(e) => updateField(field._key, 'options', e.target.value)} />
                )}
              </div>
              <div className="relative">
                <label className="block text-xs text-gray-400 mb-1 sm:hidden">Field Type</label>
                <Sel value={field.fieldType} onChange={(e) => updateField(field._key, 'fieldType', e.target.value)}>
                  {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Sel>
                <ChevronDown />
              </div>
              <div className="flex items-center justify-between sm:contents">
                <label className="flex items-center gap-2 cursor-pointer select-none sm:pt-2.5">
                  <input type="checkbox" checked={field.required}
                    onChange={(e) => updateField(field._key, 'required', e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 accent-gray-800 cursor-pointer" />
                  <span className="text-sm text-gray-600">Required</span>
                </label>
                <button type="button" onClick={() => removeField(field._key)}
                  className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-xl
                    text-gray-400 hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition text-lg font-bold sm:mt-0.5">
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" onClick={addField}
          className="mt-4 flex items-center gap-2 border border-gray-300 rounded-xl px-4 py-2 text-sm
            text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition font-medium">
          <span className="text-base leading-none">+</span> Add Field
        </button>
      </Section>
    </div>
  );

  return (
    <div className="flex gap-6 items-start">
      <div className="w-[480px] shrink-0 space-y-4">
        {LeftPanel}
        <div className="flex items-center justify-end gap-3 pb-4 flex-wrap">
          <button type="button" onClick={onCancel}
            className="flex-1 sm:flex-none px-6 py-2.5 text-sm border border-gray-300 rounded-xl text-gray-700
              hover:bg-gray-50 transition font-semibold">
            Cancel
          </button>
          <button type="button" onClick={handleSave}
            disabled={!info.title.trim() || saving}
            className="flex-1 sm:flex-none px-6 py-2.5 text-sm bg-gray-900 hover:bg-gray-800 text-white rounded-xl
              transition font-semibold disabled:opacity-40 active:scale-95 flex items-center justify-center gap-2">
            {saving && (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            Save Template
          </button>
        </div>
      </div>

      {initial && (
        <div className="flex-1 sticky top-4 h-[calc(100vh-6rem)]">
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-full">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Document Draft</p>
              <p className="text-xs text-gray-400">Tokens update as you add fields</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              <DocumentEditor
                content={draftContent}
                onChange={setDraftContent}
                parties={parties}
                fields={fields}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Delete Confirm Modal ──────────────────────────────── */
function DeleteModal({ onConfirm, onCancel, deleting }) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onCancel}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-sm p-6 border border-gray-200"
        onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <p className="text-gray-900 font-bold text-center text-base mb-1">Delete Template</p>
        <p className="text-gray-500 text-sm text-center mb-6">
          Are you sure you want to delete this template? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 px-4 py-2.5 text-sm border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition font-semibold">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={deleting}
            className="flex-1 px-4 py-2.5 text-sm bg-red-500 hover:bg-red-600 text-white rounded-xl transition font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
            {deleting && (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Template Card ─────────────────────────────────────── */
function TemplateCard({ t, onEdit, onDelete, onPreview }) {
  const id = t._id || t.id;
  const fields = (t.fields || []).filter((f) => f.fieldName?.trim());

  return (
    <div className="bg-white rounded-2xl border border-gray-200 hover:shadow-md transition-shadow overflow-hidden">
      <div className="h-1 bg-gray-900" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3 className="text-gray-900 font-bold text-sm truncate">{t.title || t.name}</h3>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {t.practiceArea && (
                <span className="text-xs bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-lg">
                  {t.practiceArea}
                </span>
              )}
            </div>
          </div>
          <span className="text-xs text-gray-400 shrink-0 whitespace-nowrap">
            {t.createdAt
              ? new Date(t.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
              : ''}
          </span>
        </div>

        {t.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{t.description}</p>
        )}

        {fields.length > 0 && (
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              {fields.length} Field{fields.length !== 1 ? 's' : ''}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {fields.slice(0, 5).map((f, i) => (
                <span key={i} className="text-xs bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-lg">
                  {f.fieldName}{f.required && <span className="text-red-400 ml-0.5">*</span>}
                </span>
              ))}
              {fields.length > 5 && (
                <span className="text-xs text-gray-400">+{fields.length - 5} more</span>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <button onClick={() => onPreview(t)}
            className="flex-1 text-xs py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-semibold transition active:scale-95">
            Preview
          </button>
          <button onClick={() => onEdit(t)}
            className="flex-1 text-xs py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-xl font-semibold transition active:scale-95">
            Edit
          </button>
          <button onClick={() => onDelete(id)}
            className="flex-1 text-xs py-2 border border-red-200 hover:bg-red-50 text-red-500 rounded-xl font-semibold transition active:scale-95">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Live Document Preview ─────────────────────────────── */
function DocumentPreview({ template, values, fields }) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

  const renderField = (field, i, fieldValues) => {
    const v = fieldValues[i];
    return (
      <p key={i} className="mb-2">
        <span className="font-semibold">{field.fieldName}:</span>{' '}
        {v ? (
          <span className="font-semibold text-gray-900 underline decoration-dotted">{v}</span>
        ) : (
          <span className="inline-block border-b border-dotted border-gray-400 min-w-[140px] text-transparent select-none">
            placeholder
          </span>
        )}
      </p>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-white px-10 py-10 text-gray-800 font-serif text-sm leading-relaxed">
      <h1 className="text-xl font-bold text-center mb-1 tracking-wide uppercase">
        {template.title || template.name}
      </h1>
      {template.practiceArea && (
        <p className="text-center text-xs text-gray-400 mb-6 uppercase tracking-widest">
          {template.practiceArea}{template.category ? ` — ${template.category}` : ''}
        </p>
      )}
      <div className="w-16 border-t-2 border-gray-800 mx-auto mb-8" />
      <p className="mb-6">
        This document is made and executed on{' '}
        <span className="font-semibold text-gray-900">{today}</span>.
      </p>
      {template.description && (
        <p className="mb-6 text-gray-600 italic">{template.description}</p>
      )}
      {(template.templateLayout || template.draftContent) ? (
        <div
          className="prose prose-sm max-w-none mb-8"
          dangerouslySetInnerHTML={{
            __html: (() => {
              let html = template.templateLayout || template.draftContent;
              ;(template.parties || []).forEach((p) => {
                const pName = p.partyName || p.name || '';
                ;(p.fields || []).forEach((f, i) => {
                  const token = `{{${pName} - ${f.fieldName}}}`;
                  const val = (values.parties?.[template.parties.indexOf(p)]?.[i]) || '';
                  html = html.replaceAll(
                    token,
                    val
                      ? `<span class="font-semibold underline decoration-dotted">${val}</span>`
                      : `<span style="border-bottom:1px dotted #aaa;min-width:100px;display:inline-block">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`
                  );
                });
              });
              fields.forEach((f, i) => {
                const token = `{{${f.fieldName}}}`;
                const val = values.general?.[i] || '';
                html = html.replaceAll(
                  token,
                  val
                    ? `<span class="font-semibold underline decoration-dotted">${val}</span>`
                    : `<span style="border-bottom:1px dotted #aaa;min-width:100px;display:inline-block">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`
                );
              });
              return html;
            })(),
          }}
        />
      ) : (
        <>
          {(template.parties || []).map((party, pi) => {
            const partyFields = (party.fields || []).filter((f) => f.fieldName?.trim());
            const partyVals = values.parties?.[pi] || {};
            if (!partyFields.length) return null;
            return (
              <div key={pi} className="mb-8">
                <p className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-3 border-b border-gray-200 pb-1">
                  {party.partyName || party.name || `Party ${pi + 1}`}
                </p>
                {partyFields.map((field, i) => renderField(field, i, partyVals))}
              </div>
            );
          })}
          {fields.length > 0 && (
            <div className="mb-8">
              {(template.parties?.length > 0) && (
                <p className="font-bold text-gray-900 uppercase text-xs tracking-widest mb-3 border-b border-gray-200 pb-1">
                  General Details
                </p>
              )}
              {fields.map((field, i) => renderField(field, i, values.general || {}))}
            </div>
          )}
        </>
      )}
      <div className={`mt-16 grid gap-12 grid-cols-2`}>
        {(template.parties?.length > 0 ? template.parties : [{ partyName: 'Advocate' }, { partyName: 'Client' }]).map((p, i) => (
          <div key={i}>
            <div className="border-b border-gray-400 mb-1 h-8" />
            <p className="text-xs text-gray-500">{p.partyName || p.name} Signature</p>
            <p className="text-xs text-gray-400 mt-0.5">Date: ___________</p>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-gray-300 mt-12">Generated via E-Notary Platform</p>
    </div>
  );
}

/* ── Preview Modal ─────────────────────────────────────── */
function PreviewModal({ template, onClose }) {
  const [values, setValues] = useState({ general: {}, parties: {} });
  const fields = (template.fields || []).filter((f) => f.fieldName?.trim());

  const setGeneral = (i, v) =>
    setValues((p) => ({ ...p, general: { ...p.general, [i]: v } }));

  const setPartyVal = (pi, i, v) =>
    setValues((p) => ({
      ...p,
      parties: { ...p.parties, [pi]: { ...(p.parties[pi] || {}), [i]: v } },
    }));

  const inputCls = 'w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 transition';

  const renderInput = (field, i, val, onChange) => {
    if (field.fieldType === 'textarea')
      return <textarea rows={2} className={inputCls} placeholder={field.placeholder || `Enter ${field.fieldName}`}
        value={val || ''} onChange={(e) => onChange(i, e.target.value)} />;
    if (field.fieldType === 'date')
      return <input type="date" className={inputCls} value={val || ''} onChange={(e) => onChange(i, e.target.value)} />;
    if (field.fieldType === 'number')
      return <input type="number" className={inputCls} placeholder={field.placeholder || `Enter ${field.fieldName}`}
        value={val || ''} onChange={(e) => onChange(i, e.target.value)} />;
    if (field.fieldType === 'file')
      return <div className="border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 text-center text-sm text-gray-400 cursor-pointer hover:border-gray-400 transition">Click to upload</div>;
    if (field.fieldType === 'dropdown')
      return (
        <div className="relative">
          <select className={inputCls + ' appearance-none'} value={val || ''} onChange={(e) => onChange(i, e.target.value)}>
            <option value="">Select...</option>
            {(field.options || []).map((o) => <option key={o}>{o}</option>)}
          </select>
          <svg className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      );
    return <input type="text" className={inputCls} placeholder={field.placeholder || `Enter ${field.fieldName}`}
      value={val || ''} onChange={(e) => onChange(i, e.target.value)} />;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col border border-gray-200"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div>
            <p className="text-gray-900 font-bold">{template.title || template.name}</p>
            {template.practiceArea && <p className="text-gray-400 text-xs mt-0.5">{template.practiceArea}</p>}
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 flex overflow-hidden">
          <div className="w-2/5 border-r border-gray-200 overflow-y-auto p-6 space-y-6 bg-gray-50">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Fill Details</p>
            {(template.parties || []).map((party, pi) => {
              const partyFields = (party.fields || []).filter((f) => f.fieldName?.trim());
              if (!partyFields.length) return null;
              return (
                <div key={pi}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {pi + 1}
                    </div>
                    <p className="text-sm font-semibold text-gray-700">{party.partyName || party.name || `Party ${pi + 1}`}</p>
                  </div>
                  <div className="space-y-3 pl-8">
                    {partyFields.map((field, i) => (
                      <div key={i}>
                        <label className="block text-xs text-gray-600 font-medium mb-1">
                          {field.fieldName}{field.required && <span className="text-red-500 ml-1">*</span>}
                        </label>
                        {renderInput(field, i, values.parties[pi]?.[i], (idx, v) => setPartyVal(pi, idx, v))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {fields.length > 0 && (
              <div>
                {template.parties?.length > 0 && (
                  <p className="text-sm font-semibold text-gray-700 mb-3">General Details</p>
                )}
                <div className="space-y-3">
                  {fields.map((field, i) => (
                    <div key={i}>
                      <label className="block text-xs text-gray-600 font-medium mb-1">
                        {field.fieldName}{field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      {renderInput(field, i, values.general[i], setGeneral)}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!fields.length && !template.parties?.length && (
              <p className="text-gray-400 text-sm text-center py-8">No fields defined.</p>
            )}
          </div>
          <div className="flex-1 overflow-hidden flex flex-col bg-gray-100">
            <div className="px-4 py-2 border-b border-gray-200 bg-white flex items-center gap-2 shrink-0">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="text-xs text-gray-400 ml-2">Document Preview — updates live</span>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <div className="bg-white h-full rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <DocumentPreview template={template} values={values} fields={fields} />
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 shrink-0">
          <button onClick={onClose}
            className="px-5 py-2.5 text-sm border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main ──────────────────────────────────────────────── */
export default function TemplateManager() {
  const dispatch = useDispatch();
  const { list: rawList, loading, saving, toast } = useSelector((s) => s.template);
  const list = Array.isArray(rawList) ? rawList : [];

  // Use practiceAreas and category directly from login response (auth state)
  const { practiceAreas = [], category = [] } = useSelector((s) => s.auth);

  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  useEffect(() => {
    dispatch(fetchTemplates());
  }, [dispatch]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => dispatch(clearTemplateToast()), 3000);
    return () => clearTimeout(t);
  }, [toast, dispatch]);

  const filtered = list.filter((t) =>
    (t.title || t.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.practiceArea || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.caseType || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (payload) => {
    const res = await dispatch(createTemplate(payload));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(fetchTemplates());
      setShowForm(false);
    }
  };

  const handleUpdate = async (payload) => {
    const id = editingTemplate._id || editingTemplate.id;
    const res = await dispatch(editTemplate({ id, payload }));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(fetchTemplates());
      setEditingTemplate(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    await dispatch(removeTemplate(id));
    dispatch(fetchTemplates());
    setDeletingId(null);
    setDeleteTargetId(null);
  };

  const isEditing = showForm || !!editingTemplate;
  const isEditMode = !!editingTemplate;

  return (
    <div className="w-full">
      {toast && (
        <div className={`fixed top-4 right-4 z-[9999] max-w-sm px-4 py-3 rounded-xl shadow-xl text-sm font-medium text-white animate-slide-in-right
          ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.message}
        </div>
      )}

      {isEditing ? (
        <div>
          <div className="flex items-center gap-2 mb-5 text-sm text-gray-400">
            <button onClick={() => { setShowForm(false); setEditingTemplate(null); }}
              className="hover:text-gray-700 transition font-medium">Templates</button>
            <span>/</span>
            <span className="text-gray-700 font-medium">
              {editingTemplate ? 'Edit Template' : 'New Template'}
            </span>
          </div>
          <TemplateForm
            initial={editingTemplate}
            saving={saving}
            practiceAreas={practiceAreas}
            categories={category}
            isEditing={isEditMode}
            onSave={editingTemplate ? handleUpdate : handleAdd}
            onCancel={() => { setShowForm(false); setEditingTemplate(null); }}
          />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-gray-900 font-bold text-base">Templates</p>
              <p className="text-gray-400 text-xs mt-0.5">
                {list.length} template{list.length !== 1 ? 's' : ''} saved
              </p>
            </div>
            <button onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm px-5 py-2.5 rounded-xl font-semibold transition active:scale-95">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Template
            </button>
          </div>

          {list.length > 0 && (
            <div className="relative">
              <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none
                  focus:ring-2 focus:ring-gray-300 transition bg-white text-gray-700 placeholder-gray-400"
                placeholder="Search by title, practice area or case type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-20">
              <svg className="animate-spin w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 px-6 py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-700 font-semibold text-sm">No templates yet</p>
              <p className="text-gray-400 text-xs mt-1 mb-5">Build your first legal document template with custom fields</p>
              <button onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm px-5 py-2.5 rounded-xl font-semibold transition">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Template
              </button>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((t) => (
                <TemplateCard key={t._id || t.id} t={t}
                  onEdit={(tmpl) => setEditingTemplate(tmpl)}
                  onDelete={(id) => setDeleteTargetId(id)}
                  onPreview={setPreviewTemplate}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {previewTemplate && (
        <PreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
      )}

      {deleteTargetId && (
        <DeleteModal
          deleting={deletingId === deleteTargetId}
          onConfirm={() => handleDelete(deleteTargetId)}
          onCancel={() => setDeleteTargetId(null)}
        />
      )}
    </div>
  );
}
