import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Placeholder from '@tiptap/extension-placeholder';

// Toolbar button
function ToolBtn({ onClick, active, title, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className={`px-2 py-1 rounded text-sm font-medium transition
        ${active ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-gray-200 mx-1" />;
}

// Build token string
const tok = (label) => `<strong>{{${label}}}</strong>`;

// Rental agreement starter template
function rentalAgreementDraft(ownerParty, tenantParty) {
  const o = ownerParty?.partyName || ownerParty?.name || 'Owner';
  const t = tenantParty?.partyName || tenantParty?.name || 'Tenant';
  const field = (party, name) => tok(`${party} - ${name}`);

  return `
<h1 style="text-align:center">RENTAL AGREEMENT</h1>
<p style="text-align:center">&nbsp;</p>
<p>This <strong>RENTAL AGREEMENT</strong> is executed at ${tok('Place')} on this ${tok('Date')} day of ${tok('Month')}, ${tok('Year')} by and between:</p>
<p>&nbsp;</p>
<p>${field(o, 'Full Name')}, S/o or D/o. ${field(o, "Father's Name")}, ${field(o, 'Permanent Address')} (hereinafter jointly and severally called the <strong>"OWNER"</strong>, which expression shall include their heirs, legal representatives, successors and assigns) of the <strong>ONE PART</strong>:</p>
<p>&nbsp;</p>
<p><strong>AND</strong>, in favour of:</p>
<p>&nbsp;</p>
<p>${field(t, 'Full Name')}, S/o or D/o. ${field(t, "Father's Name")}, Working/Studying at ${field(t, 'Office/Institution Address')} having a permanent address at ${field(t, 'Permanent Address')} (hereinafter called the <strong>"TENANT"</strong>, which expression shall include its legal representatives, successors and assigns) of the <strong>OTHER PART</strong>.</p>
<p>&nbsp;</p>
<p><strong>WHEREAS</strong> the Owner is the absolute owner of the property situated at ${tok('Property Address')} hereinafter referred to as <strong>"Demised Premises"</strong>.</p>
<p>&nbsp;</p>
<p><strong>WHEREAS</strong> the Tenant has requested the Owner to grant Rent with respect to the Schedule Premises and the Owner has agreed to rent out to the Tenant the Property for residential purposes only, on the following terms and conditions:</p>
<p>&nbsp;</p>
<p><strong>NOW THIS DEED WITNESSETH AS FOLLOWS:</strong></p>
<p>&nbsp;</p>
<ol>
<li><p>The rent in respect of the "Demised Premises" shall commence from ${tok('Start Date')} and shall be valid till ${tok('End Date')}. Thereafter, the same may be extended further on mutual consent of both the parties.</p></li>
<li><p>That the Tenant shall pay to the Owner a monthly rent of Rs. ${tok('Monthly Rent Amount')}, excluding electricity and water bill. The rent shall be paid on or before 7th day of each month without fail.</p></li>
<li><p>That the Tenant shall pay to the Owner a monthly maintenance charge of Rs. ${tok('Maintenance Charge')} towards the maintenance of Generator, Elevator, Guards, Common Areas and Lawn.</p></li>
<li><p>That the Tenant shall pay for the running cost of elevator and generator separately to the Owner.</p></li>
<li><p>That during the Rent period, the Tenant shall pay for the use of electricity and water as per bills received from the authorities concerned directly.</p></li>
<li><p>The Tenant will pay to the Owner an interest-free refundable security deposit of Rs. ${tok('Security Deposit Amount')} vide cheque no ${tok('Cheque Number')} dated ${tok('Cheque Date')} at the time of signing the Rent Agreement.</p></li>
<li><p>That all the sanitary, electrical and other fittings and fixtures and appliances in the premises shall be handed over from the Owner to the Tenant in good working condition.</p></li>
<li><p>That the Tenant shall not sublet, assign or part with the demised premises in whole or part thereof to any person in any circumstances whatsoever and the same shall be used for the bonafide residential purposes only.</p></li>
<li><p>That the day-to-day minor repairs will be the responsibility of the Tenant at his/her own expense. However, any structural or major repairs, if so required, shall be carried out by the Owner.</p></li>
<li><p>That no structural additions or alterations shall be made by the Tenant in the premises without the prior written consent of the Owner.</p></li>
<li><p>That the Owner shall hold the right to visit in person or through his authorized agent(s) to enter upon the demised premises for inspection (not exceeding once in a month) or to carry out repairs as and when required.</p></li>
<li><p>That the Tenant shall comply with all the rules and regulations of the local authority applicable to the demised premises.</p></li>
<li><p>That the Owner shall pay for all taxes/cesses levied on the premises by the local or government authorities.</p></li>
<li><p>That this Rent Agreement can be terminated before the expiry of this tenancy period by serving One month prior notice in writing by either party.</p></li>
<li><p>In case of any dispute to this agreement, the same will be settled in the jurisdiction of the ${tok('City')} civil courts.</p></li>
</ol>
<p>&nbsp;</p>
<p><strong>IN WITNESS WHEREOF</strong> both parties agree and sign this agreement on this day and year.</p>
<p>&nbsp;</p>
<p><strong>WITNESSES:</strong></p>
<ol>
<li><p>${tok('Witness 1 Name')} — ${tok('Witness 1 Address')}</p></li>
<li><p>${tok('Witness 2 Name')} — ${tok('Witness 2 Address')}</p></li>
</ol>
<p>&nbsp;</p>
<table style="width:100%;border-collapse:collapse">
  <tr>
    <td style="width:50%;padding:16px;text-align:center">
      ___________________<br/>
      <strong>${field(o, 'Full Name')}</strong><br/>
      <em>OWNER</em>
    </td>
    <td style="width:50%;padding:16px;text-align:center">
      ___________________<br/>
      <strong>${field(t, 'Full Name')}</strong><br/>
      <em>TENANT</em>
    </td>
  </tr>
</table>
`.trim();
}

// Generate draft content from parties + fields
export function buildDraftFromParties(parties = [], fields = []) {
  if (!parties.length && !fields.length) return '';

  // Check if it looks like a rental agreement (Owner + Tenant)
  const ownerParty  = parties.find((p) => /owner|landlord/i.test(p.partyName || p.name || ''));
  const tenantParty = parties.find((p) => /tenant|renter/i.test(p.partyName || p.name || ''));

  if (ownerParty && tenantParty) {
    return rentalAgreementDraft(ownerParty, tenantParty);
  }

  // Generic draft for other party combinations
  const lines = [];
  lines.push(`<h1 style="text-align:center">AGREEMENT</h1>`);
  lines.push(`<p style="text-align:center"><em>Executed on ${tok('Date')} at ${tok('Place')}.</em></p><p>&nbsp;</p>`);

  parties.forEach((p, i) => {
    const pName   = p.partyName || p.name || `Party ${i + 1}`;
    const pFields = (p.fields || []).filter((f) => f.fieldName?.trim());
    if (!pFields.length) return;
    lines.push(`<p><strong>${pName.toUpperCase()}</strong></p>`);
    pFields.forEach((f) => lines.push(`<p>${f.fieldName}: ${tok(`${pName} - ${f.fieldName}`)}</p>`));
    lines.push(`<p>&nbsp;</p>`);
  });

  fields.filter((f) => f.fieldName?.trim()).forEach((f) => {
    lines.push(`<p>${f.fieldName}: ${tok(f.fieldName)}</p>`);
  });

  lines.push(`<p>&nbsp;</p><p><strong>IN WITNESS WHEREOF</strong> both parties agree and sign this agreement.</p><p>&nbsp;</p>`);

  const sigCols = parties.map((p) => {
    const pName = p.partyName || p.name || 'Party';
    return `<td style="width:${100 / parties.length}%;padding:16px;text-align:center">___________________<br/><strong>${pName}</strong></td>`;
  }).join('');

  if (sigCols) lines.push(`<table style="width:100%;border-collapse:collapse"><tr>${sigCols}</tr></table>`);

  return lines.join('\n');
}

export default function DocumentEditor({ content, onChange, parties = [], fields = [] }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Start writing your document here...' }),
    ],
    content: content || '',
    onUpdate: ({ editor }) => onChange?.(editor.getHTML()),
  });

  if (!editor) return null;

  const insertToken = (label) => {
    editor.chain().focus().insertContent(`<strong>{{${label}}}</strong> `).run();
  };

  const loadDraft = () => {
    const draft = buildDraftFromParties(parties, fields);
    editor.commands.setContent(draft);
    onChange?.(draft);
  };

  const partyTokens = parties.flatMap((p) =>
    (p.fields || [])
      .filter((f) => f.fieldName?.trim())
      .map((f) => ({ label: `${p.partyName || p.name} - ${f.fieldName}` }))
  );

  const generalTokens = fields
    .filter((f) => f.fieldName?.trim())
    .map((f) => ({ label: f.fieldName }));

  const allTokens = [...partyTokens, ...generalTokens];

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-gray-200 bg-gray-50">
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
          <span className="font-bold">B</span>
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
          <span className="italic">I</span>
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline">
          <span className="underline">U</span>
        </ToolBtn>

        <Divider />

        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</ToolBtn>

        <Divider />

        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('left').run()}    active={editor.isActive({ textAlign: 'left' })}    title="Left">&#8676;</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('center').run()}  active={editor.isActive({ textAlign: 'center' })}  title="Center">&#8596;</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('right').run()}   active={editor.isActive({ textAlign: 'right' })}   title="Right">&#8677;</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} title="Justify">&#8644;</ToolBtn>

        <Divider />

        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()}  active={editor.isActive('bulletList')}  title="Bullet List">&#8226;&#8226;</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">1.</ToolBtn>

        <Divider />

        <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Undo">&#8630;</ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Redo">&#8631;</ToolBtn>

        {/* Auto-generate draft button */}
        {allTokens.length > 0 && (
          <>
            <Divider />
            <button
              type="button"
              onMouseDown={(e) => { e.preventDefault(); loadDraft(); }}
              className="px-3 py-1 rounded text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition ml-1"
              title="Auto-generate draft from parties and fields"
            >
              Auto Draft
            </button>
          </>
        )}
      </div>

      {/* Token inserter */}
      {allTokens.length > 0 && (
        <div className="px-3 py-2 border-b border-gray-200 bg-blue-50">
          <p className="text-xs text-blue-600 font-semibold mb-1.5">Insert Field Placeholder</p>
          <div className="flex flex-wrap gap-1.5">
            {allTokens.map((t, i) => (
              <button key={i} type="button" onClick={() => insertToken(t.label)}
                className="text-xs bg-white border border-blue-200 text-blue-700 px-2.5 py-1 rounded-lg
                  hover:bg-blue-600 hover:text-white hover:border-blue-600 transition font-medium">
                {`{{${t.label}}}`}
              </button>
            ))}
          </div>
          <p className="text-xs text-blue-400 mt-1.5">Click a token to insert at cursor. Use "Auto Draft" to generate a full draft.</p>
        </div>
      )}

      {/* Editor */}
      <EditorContent
        editor={editor}
        className="min-h-[400px] px-6 py-5 text-sm text-gray-800 leading-relaxed
          prose prose-sm max-w-none
          [&_.ProseMirror]:outline-none
          [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]
          [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-gray-300
          [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left
          [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none"
      />
    </div>
  );
}
