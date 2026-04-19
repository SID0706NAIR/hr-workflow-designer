import { useAutomations } from '../../hooks/useAutomations';
import { KVEditor } from './KVEditor';
import { Field, TextInput, TextAreaInput, NumberInput, Toggle, selectStyle } from './FormFields';
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
} from '../../types/workflow';

// ─── Start ───────────────────────────────────────────────────────────────────

interface StartFormProps { data: StartNodeData; onChange: (d: Partial<StartNodeData>) => void; }

export function StartForm({ data, onChange }: StartFormProps) {
  return (
    <>
      <Field label="Start Title *">
        <TextInput value={data.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Employee Onboarding" required />
      </Field>
      <KVEditor pairs={data.metadata} onChange={(metadata) => onChange({ metadata })} label="Metadata" />
    </>
  );
}

// ─── Task ────────────────────────────────────────────────────────────────────

interface TaskFormProps { data: TaskNodeData; onChange: (d: Partial<TaskNodeData>) => void; }

export function TaskForm({ data, onChange }: TaskFormProps) {
  return (
    <>
      <Field label="Title *">
        <TextInput value={data.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Collect Documents" required />
      </Field>
      <Field label="Description">
        <TextAreaInput value={data.description} onChange={(v) => onChange({ description: v })} placeholder="What needs to happen?" />
      </Field>
      <Field label="Assignee">
        <TextInput value={data.assignee} onChange={(v) => onChange({ assignee: v })} placeholder="Name or role" />
      </Field>
      <Field label="Due Date">
        <input
          type="date"
          value={data.dueDate}
          onChange={(e) => onChange({ dueDate: e.target.value })}
          style={{ width: '100%', padding: '7px 10px', borderRadius: 7, border: '1px solid rgba(255,255,255,0.1)', background: '#0f0f1a', color: '#e2e8f0', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
        />
      </Field>
      <KVEditor pairs={data.customFields} onChange={(customFields) => onChange({ customFields })} label="Custom Fields" />
    </>
  );
}

// ─── Approval ────────────────────────────────────────────────────────────────

const ROLES = ['Manager', 'HRBP', 'Director', 'VP', 'CEO', 'Legal'];

interface ApprovalFormProps { data: ApprovalNodeData; onChange: (d: Partial<ApprovalNodeData>) => void; }

export function ApprovalForm({ data, onChange }: ApprovalFormProps) {
  return (
    <>
      <Field label="Title">
        <TextInput value={data.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Manager Approval" />
      </Field>
      <Field label="Approver Role">
        <select
          style={selectStyle}
          value={data.approverRole}
          onChange={(e) => onChange({ approverRole: e.target.value })}
        >
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </Field>
      <Field label="Auto-Approve After (days)">
        <NumberInput value={data.autoApproveThreshold} onChange={(v) => onChange({ autoApproveThreshold: v })} min={0} />
      </Field>
    </>
  );
}

// ─── Automated ───────────────────────────────────────────────────────────────

interface AutomatedFormProps { data: AutomatedNodeData; onChange: (d: Partial<AutomatedNodeData>) => void; }

export function AutomatedForm({ data, onChange }: AutomatedFormProps) {
  const { automations, loading } = useAutomations();
  const selectedAction = automations.find((a) => a.id === data.actionId);

  const handleActionChange = (id: string) => {
    const action = automations.find((a) => a.id === id);
    const actionParams: Record<string, string> = {};
    action?.params.forEach((p) => { actionParams[p] = ''; });
    onChange({ actionId: id, actionParams });
  };

  return (
    <>
      <Field label="Title">
        <TextInput value={data.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Send Welcome Email" />
      </Field>
      <Field label="Action">
        <select
          style={selectStyle}
          value={data.actionId}
          onChange={(e) => handleActionChange(e.target.value)}
          disabled={loading}
        >
          <option value="">{loading ? 'Loading…' : '— Select action —'}</option>
          {automations.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Field>

      {selectedAction?.params.map((param) => (
        <Field key={param} label={param}>
          <TextInput
            value={data.actionParams[param] ?? ''}
            onChange={(v) => onChange({ actionParams: { ...data.actionParams, [param]: v } })}
            placeholder={`Enter ${param}`}
          />
        </Field>
      ))}
    </>
  );
}

// ─── End ─────────────────────────────────────────────────────────────────────

interface EndFormProps { data: EndNodeData; onChange: (d: Partial<EndNodeData>) => void; }

export function EndForm({ data, onChange }: EndFormProps) {
  return (
    <>
      <Field label="End Message">
        <TextAreaInput value={data.endMessage} onChange={(v) => onChange({ endMessage: v })} placeholder="Workflow complete!" rows={2} />
      </Field>
      <Field label="Options">
        <Toggle checked={data.summaryFlag} onChange={(v) => onChange({ summaryFlag: v })} label="Generate summary report" />
      </Field>
    </>
  );
}
