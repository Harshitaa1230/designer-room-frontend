import { describe, expect, it, beforeEach } from 'vitest'
import { useGradientStore } from './useGradientStore'

describe('useGradientStore', () => {
  beforeEach(() => useGradientStore.getState().reset())

  it('adds, edits, selects, and removes stops without going below two', () => {
    const initial = useGradientStore.getState().gradient
    useGradientStore.getState().addStop(50)
    const added = useGradientStore.getState()
    const addedStop = added.gradient.stops.find((stop) => stop.position === 50)!

    expect(added.gradient.stops).toHaveLength(3)
    expect(added.selectedStopId).toBe(addedStop.id)

    added.updateStop(addedStop.id, { color: '#00ff00', alpha: 0.5 })
    expect(useGradientStore.getState().gradient.stops.find((stop) => stop.id === addedStop.id)).toMatchObject({
      color: '#00ff00',
      alpha: 0.5,
    })

    useGradientStore.getState().removeStop(addedStop.id)
    expect(useGradientStore.getState().gradient.stops).toHaveLength(initial.stops.length)
    useGradientStore.getState().removeStop(initial.stops[0].id)
    useGradientStore.getState().removeStop(initial.stops[1].id)
    expect(useGradientStore.getState().gradient.stops).toHaveLength(2)
  })

  it('supports undo and redo for edits', () => {
    const store = useGradientStore.getState()
    store.setAngle(145)
    expect(useGradientStore.getState().gradient.angle).toBe(145)

    useGradientStore.getState().undo()
    expect(useGradientStore.getState().gradient.angle).toBe(115)

    useGradientStore.getState().redo()
    expect(useGradientStore.getState().gradient.angle).toBe(145)
  })

  it('records stop dragging as one undoable interaction', () => {
    const store = useGradientStore.getState()
    const stopId = store.gradient.stops[1].id
    store.beginInteraction()
    store.previewStopPosition(stopId, 62)
    useGradientStore.getState().previewStopPosition(stopId, 68)
    useGradientStore.getState().endInteraction()

    expect(useGradientStore.getState().undoStack).toHaveLength(1)
    expect(useGradientStore.getState().gradient.stops.find((stop) => stop.id === stopId)?.position).toBe(68)
    useGradientStore.getState().undo()
    expect(useGradientStore.getState().gradient.stops.find((stop) => stop.id === stopId)?.position).toBe(100)
  })

  it('caps undo history at fifty snapshots', () => {
    for (let angle = 0; angle < 65; angle += 1) useGradientStore.getState().setAngle(angle)

    expect(useGradientStore.getState().undoStack).toHaveLength(50)
  })

  it('reverses and evenly distributes stops', () => {
    useGradientStore.getState().addStop(28)
    useGradientStore.getState().updateStop(useGradientStore.getState().selectedStopId, { position: 73 })
    useGradientStore.getState().reverse()
    expect(useGradientStore.getState().gradient.stops.map((stop) => stop.position)).toEqual([0, 27, 100])

    useGradientStore.getState().distribute()
    expect(useGradientStore.getState().gradient.stops.map((stop) => stop.position)).toEqual([0, 50, 100])
  })

  it('keeps locked stops unchanged and refuses to delete them', () => {
    useGradientStore.getState().addStop(50)
    const store = useGradientStore.getState()
    const id = store.selectedStopId
    store.updateStop(id, { locked: true })
    const lockedStop = useGradientStore.getState().gradient.stops.find((stop) => stop.id === id)!
    useGradientStore.getState().updateStop(id, { color: '#00ff00' })
    useGradientStore.getState().removeStop(id)

    expect(useGradientStore.getState().gradient.stops.find((stop) => stop.id === id)).toEqual(lockedStop)
  })
})
