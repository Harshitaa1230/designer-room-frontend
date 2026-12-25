import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Builder } from './Builder'

describe('Builder', () => {
  it('renders and shows #FF5A00', () => {
    render(<Builder embedded />)

    expect(screen.getAllByText('#FF5A00').length).toBeGreaterThan(0)
  })
})
