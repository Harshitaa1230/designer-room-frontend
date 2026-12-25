import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Builder } from './Builder'

describe('Builder', () => {
  it('renders and shows #FF5A00', () => {
    render(<Builder embedded />)

    expect(screen.getAllByText('#FF5A00').length).toBeGreaterThan(0)
  })

  it('typing #0000FF in the hex input updates the pill and the marked shade', () => {
    render(<Builder embedded />)

    fireEvent.change(screen.getByLabelText('Primary color HEX value'), {
      target: { value: '#0000FF' },
    })

    expect(screen.getByTestId('primary-pill')).toHaveTextContent('Primary · #0000FF')
    expect(screen.getByRole('button', { name: 'Select primary 700 (#0000FF)' })).toHaveTextContent('Primary')
    expect(screen.getAllByText('#0000FF').length).toBeGreaterThan(0)
    expect(screen.getByLabelText('Primary: #0000FF')).toBeInTheDocument()
    expect(screen.queryByLabelText(/Semantic:/)).not.toBeInTheDocument()
  })
})
