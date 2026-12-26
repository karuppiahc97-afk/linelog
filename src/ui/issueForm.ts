import type { IssueInput } from '../issues'
import { ISSUE_TEMPLATES } from '../issueTemplates'

export function issueForm(onSave: (input: IssueInput) => string | undefined): HTMLElement {
  const section = document.createElement('section')
  section.className = 'card'
  section.id = 'log-issue'
  section.innerHTML = `
    <h2>Log an issue</h2>
    <p class="subtle">Saved under the current device shift.</p>
    <p class="subtle">Tap a template to fill the type and reason, then edit as needed.</p>
    <div id="issue-templates" class="template-list" aria-label="Issue templates"></div>
    <form id="issue-form">
      <label for="kind">Issue type</label>
      <select id="kind"><option value="downtime">Downtime</option><option value="defect">Defect</option></select>
      <div id="downtime-fields">
        <label for="reason">Reason</label><input id="reason" type="text" />
        <label for="minutes">Minutes</label><input id="minutes" type="number" min="0.01" step="any" inputmode="decimal" />
      </div>
      <div id="defect-fields" hidden>
        <label for="defect-type">Defect type</label><input id="defect-type" type="text" />
        <label for="quantity">Quantity</label><input id="quantity" type="number" min="1" step="1" inputmode="numeric" />
      </div>
      <label for="machine-name">Machine name (optional)</label>
      <input id="machine-name" type="text" list="machine-suggestions" autocomplete="off" />
      <datalist id="machine-suggestions"><option value="Press-01"></option><option value="Weld-02"></option><option value="CNC-03"></option></datalist>
      <label for="owner">Owner</label><input id="owner" type="text" required />
      <label for="priority">Priority</label>
      <select id="priority"><option value="medium">Medium</option><option value="low">Low</option><option value="high">High</option></select>
      <label class="check"><input id="close-now" type="checkbox" /> Fixed on the spot</label>
      <div id="note-field" hidden><label for="closing-note">Closing note</label><textarea id="closing-note" rows="2"></textarea></div>
      <button type="submit">Save issue</button>
      <p id="form-error" class="error" role="alert"></p>
    </form>
  `
  const find = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector)!
  const kind = find<HTMLSelectElement>('#kind')
  const showKindFields = () => {
    find<HTMLElement>('#downtime-fields').hidden = kind.value !== 'downtime'
    find<HTMLElement>('#defect-fields').hidden = kind.value !== 'defect'
  }
  kind.addEventListener('change', showKindFields)
  const templates = find<HTMLElement>('#issue-templates')
  for (const template of ISSUE_TEMPLATES) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'secondary'
    button.textContent = template.label
    button.addEventListener('click', () => {
      kind.value = template.kind
      showKindFields()
      const detail = template.kind === 'downtime' ? '#reason' : '#defect-type'
      find<HTMLInputElement>(detail).value = template.reason
      find<HTMLInputElement>('#minutes').value = ''
      find<HTMLInputElement>('#quantity').value = ''
      find<HTMLElement>('#form-error').textContent = ''
    })
    templates.append(button)
  }
  const closeNow = find<HTMLInputElement>('#close-now')
  closeNow.addEventListener('change', () => {
    find<HTMLElement>('#note-field').hidden = !closeNow.checked
  })
  find<HTMLFormElement>('#issue-form').addEventListener('submit', (event) => {
    event.preventDefault()
    const owner = find<HTMLInputElement>('#owner').value
    const machineName = find<HTMLInputElement>('#machine-name').value
    const priority = find<HTMLSelectElement>('#priority').value as IssueInput['priority']
    const closingNote = closeNow.checked ? find<HTMLTextAreaElement>('#closing-note').value : undefined
    if (closeNow.checked && !closingNote?.trim()) {
      find<HTMLTextAreaElement>('#closing-note').setCustomValidity('Enter a closing note.')
      find<HTMLTextAreaElement>('#closing-note').reportValidity()
      return
    }
    const error = kind.value === 'downtime'
      ? onSave({ kind: 'downtime', lineId: '', machineName, owner, priority, closingNote,
        reason: find<HTMLInputElement>('#reason').value,
        minutes: Number(find<HTMLInputElement>('#minutes').value) })
      : onSave({ kind: 'defect', lineId: '', machineName, owner, priority, closingNote,
        defectType: find<HTMLInputElement>('#defect-type').value,
        quantity: Number(find<HTMLInputElement>('#quantity').value) })
    find<HTMLElement>('#form-error').textContent = error ?? ''
  })
  find<HTMLTextAreaElement>('#closing-note').addEventListener('input', (event) => {
    (event.target as HTMLTextAreaElement).setCustomValidity('')
  })
  return section
}
