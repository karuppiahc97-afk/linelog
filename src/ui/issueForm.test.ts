// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { issueForm } from './issueForm'

function templateButton(form: HTMLElement, label: string): HTMLButtonElement {
  const button = [...form.querySelectorAll<HTMLButtonElement>('#issue-templates button')]
    .find((item) => item.textContent === label)
  if (!button) throw new Error(`Missing template: ${label}`)
  return button
}

describe('issue form templates', () => {
  it('preserves minutes and quantity in their own fields when templates change type', () => {
    const form = issueForm(vi.fn())
    const minutes = form.querySelector<HTMLInputElement>('#minutes')!
    const quantity = form.querySelector<HTMLInputElement>('#quantity')!
    const kind = form.querySelector<HTMLSelectElement>('#kind')!
    minutes.value = '12.5'
    quantity.value = '7'

    templateButton(form, 'Surface scratch').click()
    expect(kind.value).toBe('defect')
    expect(form.querySelector<HTMLInputElement>('#defect-type')!.value).toBe('Surface scratch')
    expect(minutes.value).toBe('12.5')
    expect(quantity.value).toBe('7')

    templateButton(form, 'Machine breakdown').click()
    expect(kind.value).toBe('downtime')
    expect(form.querySelector<HTMLInputElement>('#reason')!.value).toBe('Machine breakdown')
    expect(minutes.value).toBe('12.5')
    expect(quantity.value).toBe('7')
  })

  it('keeps template text editable and saves only the selected type of amount', () => {
    const onSave = vi.fn()
    const form = issueForm(onSave)
    templateButton(form, 'Weld defect').click()
    form.querySelector<HTMLInputElement>('#defect-type')!.value = 'Custom weld check'
    form.querySelector<HTMLInputElement>('#minutes')!.value = '20'
    form.querySelector<HTMLInputElement>('#quantity')!.value = '3'
    form.querySelector<HTMLInputElement>('#owner')!.value = 'Alex Sample'
    form.querySelector<HTMLFormElement>('#issue-form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      kind: 'defect', defectType: 'Custom weld check', quantity: 3,
    }))
    expect(onSave.mock.calls[0][0]).not.toHaveProperty('minutes')
  })
})
