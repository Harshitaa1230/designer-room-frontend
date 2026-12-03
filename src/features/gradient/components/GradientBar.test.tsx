import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { GradientBar } from './GradientBar'
import { useGradientStore } from '@/features/gradient/state/useGradientStore'

describe('GradientBar', () => {
  beforeEach(() => useGradientStore.getState().reset())

  it('adds a stop when the gradient track is clicked', () => {
    render(<GradientBar gradient={useGradientStore.getState().gradient} />)

    fireEvent.click(screen.getByRole('group', { name: /Gradient stops/ }), { clientX: 40 })

    expect(useGradientStore.getState().gradient.stops).toHaveLength(3)
    expect(useGradientStore.getState().selectedStopId).toBe('gradient-stop-1')
  })

  it('nudges the focused stop with the keyboard', () => {
    const gradient = useGradientStore.getState().gradient
    render(<GradientBar gradient={gradient} />)
    const handle = screen.getByRole('slider', { name: /100 percent/ })
    fireEvent.keyDown(handle, { key: 'ArrowLeft' })

    expect(useGradientStore.getState().gradient.stops.find((stop) => stop.id === 'stop-end')?.position).toBe(99)
  })
})
