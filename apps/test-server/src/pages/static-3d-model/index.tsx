import { enableDebugTool, Model, ModelRef } from '@webspatial/react-sdk'
import { RefObject, useEffect, useRef, useState } from 'react'
import { Logger, useLogger } from './Logger'

enableDebugTool()

function App() {
  const modelRef = useRef<ModelRef | null>(null)
  const [logs, logLine, clearLog] = useLogger()
  const [transform, setTransform] = useState('')
  const [dragTranslation, setDragTranslation] = useState({ x: 0, y: 0, z: 0 })
  const [currentTime, setCurrentTime] = useState(0.0)
  const [playbackRate, setPlaybackRate] = useState(1.0)
  const [loop, setLoop] = useState(true)
  const [loading, setLoading] = useState<'eager' | 'lazy'>('eager')
  const [isOrbit, setIsOrbit] = useState(true)
  const [boundingBoxCenter, setBoundingBoxCenter] = useState({
    x: 0,
    y: 0,
    z: 0,
  })
  const [boundingBoxExtents, setBoundingBoxExtents] = useState({
    x: 0,
    y: 0,
    z: 0,
  })
  useEffect(() => {
    modelRef
      .current!.ready?.then(() => logLine('ref.current.ready success'))
      .catch(() => logLine('ref.current.ready error'))
  }, [logLine])
  // Monitor duration and pause state since there is no playback lifecycle events
  useEffect(() => {
    const id = setInterval(
      () => setCurrentTime(modelRef.current?.currentTime ?? 0.0),
      200,
    )
    return () => clearInterval(id)
  }, [setCurrentTime])

  return (
    <div className="prose max-w-none p-10" style={{ spatial: 'page' }}>
      <CSSTransform onChange={setTransform} />
      <EntityTransform model={modelRef} />
      <Model
        // src="/modelasset/cone.usdz"
        poster="/img/toy_drummer.png"
        enable-xr
        autoPlay={false}
        loop={loop}
        stagemode={isOrbit ? 'orbit' : 'none'}
        style={{
          position: 'relative',
          height: '200px',
          '--xr-depth': '100px',
          depth: '100px',
          '--xr-back': '50px',
          insetBack: '50px',
          marginBottom: '20px',
          transform,
          backgroundColor: 'lightgrey',
        }}
        ref={modelRef}
        onError={e => logLine(`Model error ${modelRef.current?.currentSrc}`)}
        onLoad={e => {
          logLine(`Model success ${e.currentTarget.currentSrc}`)
          const { boundingBoxCenter, boundingBoxExtents } = e.currentTarget
          if (boundingBoxCenter != null) setBoundingBoxCenter(boundingBoxCenter)
          if (boundingBoxExtents != null)
            setBoundingBoxExtents(boundingBoxExtents)
        }}
        onSpatialTap={e => {
          logLine('model onSpatialTap', e.detail.location3D)
        }}
        onSpatialDragStart={e => setDragTranslation({ x: 0, y: 0, z: 0 })}
        onSpatialDrag={e => {
          const delta = {
            x: e.detail.translation3D.x - dragTranslation.x,
            y: e.detail.translation3D.y - dragTranslation.y,
            z: e.detail.translation3D.z - dragTranslation.z,
          }
          entityTransform(modelRef, e =>
            e.translateSelf(delta.x, delta.y, delta.z),
          )
          setDragTranslation(e.detail.translation3D)
        }}
        onSpatialDragEnd={e => {
          entityTransform(modelRef, e =>
            e.setMatrixValue('translate3d(0, 0, 0)'),
          )
          setDragTranslation({ x: 0, y: 0, z: 0 })
        }}
      >
        <source src="/modelasset/Fox_animated.glb" type="model/gltf-binary" />
        <source
          src="https://webkit.org/demos/model-demos/models/stopwatch.usdz"
          type="model/vnd.usdz+zip"
        />
        <source
          src="https://developer.apple.com/augmented-reality/quick-look/models/drummertoy/toy_drummer.usdz"
          type="model/vnd.usdz+zip"
        />
        <source
          src="https://developer.apple.com/augmented-reality/quick-look/models/biplane/toy_biplane_realistic.usdz"
          type="model/vnd.usdz+zip"
        />
        <img
          src="/modelasset/cone.png"
          className="w-full h-[200px] object-contain"
        />
      </Model>
      <section className="playbackControls">
        <button
          className="btn m-1"
          onClick={() => {
            if (modelRef.current?.currentTime != undefined) {
              modelRef.current.currentTime -= 10
            }
          }}
        >
          ⏪
        </button>
        <button
          className="btn btn-success m-1"
          onClick={() => modelRef.current?.play()}
        >
          |▶
        </button>
        <button
          className="btn btn-info  m-1"
          onClick={() => modelRef.current?.pause()}
        >
          ⏸
        </button>
        <button
          className="btn m-1"
          onClick={() => {
            if (modelRef.current?.currentTime != undefined) {
              modelRef.current.currentTime += 10
            }
          }}
        >
          ⏩
        </button>
        <label className="inline-flex items-center align-middle">
          <input
            type="checkbox"
            className="checkbox"
            checked={loop}
            onChange={() => setLoop(!loop)}
          />
          <span className="label-text m-1">Loop</span>
        </label>
        <label className="inline-flex items-center align-middle">
          <input
            type="checkbox"
            className="checkbox"
            checked={loading === 'eager'}
            onChange={() => setLoading(loading === 'eager' ? 'lazy' : 'eager')}
          />
          <span className="label-text m-1">Eager</span>
        </label>
        <label className="inline-flex items-center align-middle">
          <input
            type="checkbox"
            className="checkbox"
            checked={isOrbit}
            onChange={() => setIsOrbit(!isOrbit)}
          />
          <span className="label-text m-1">Orbit</span>
        </label>
        <select
          className="select m-1"
          value={playbackRate}
          onChange={e => {
            setPlaybackRate(parseFloat(e.target.value))
            if (modelRef.current?.playbackRate) {
              modelRef.current.playbackRate = parseFloat(e.target.value)
            }
          }}
        >
          <option value={0.5}>0.5</option>
          <option value={1.0}>1.0</option>
          <option value={1.5}>1.5</option>
          <option value={100.0}>100.0</option>
        </select>
        <span className="m-1">
          Time: {currentTime.toFixed(2)}/
          {modelRef.current?.duration?.toFixed(2)}s, Paused:{' '}
          {`${modelRef.current?.paused ?? true}`}, Rate:{' '}
          {modelRef.current?.playbackRate}
        </span>
      </section>
      <Logger logs={logs} clearLog={clearLog} />
      <section className="boundingBox">
        <h2>Bounding Box</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Property</th>
              <th scope="col">X (m)</th>
              <th scope="col">Y (m)</th>
              <th scope="col">Z (m)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <code>boundingBoxCenter</code>
              </th>
              <td>{boundingBoxCenter.x.toFixed(4)}</td>
              <td>{boundingBoxCenter.y.toFixed(4)}</td>
              <td>{boundingBoxCenter.z.toFixed(4)}</td>
            </tr>
            <tr>
              <th scope="row">
                <code>boundingBoxExtents</code>
              </th>
              <td>{boundingBoxExtents.x.toFixed(4)}</td>
              <td>{boundingBoxExtents.y.toFixed(4)}</td>
              <td>{boundingBoxExtents.z.toFixed(4)}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <Model
        enable-xr
        autoPlay
        loading={loading}
        stagemode="orbit"
        style={{
          height: '200px',
          '--xr-depth': '100px',
          '--xr-back': '50px',
          marginTop: 100,
          marginBottom: '20px',
          backgroundColor: 'lightgrey',
        }}
      >
        <source
          src="/modelasset/Character_animated.usdz"
          type="model/vnd.usdz+zip"
        />
        <img
          src="/img/toy_drummer.png"
          className="w-full h-[200px] object-contain"
        />
      </Model>
      <Model
        poster="/img/toy_drummer.png"
        enable-xr
        style={{
          height: '200px',
          '--xr-depth': '100px',
          '--xr-back': '50px',
          marginBottom: '20px',
        }}
      />
    </div>
  )
}

type CSSTransformProps = { onChange: (transform: string) => void }
function CSSTransform({ onChange }: CSSTransformProps) {
  const [translateX, setTranslateX] = useState(0)
  const [translateY, setTranslateY] = useState(0)
  const [translateZ, setTranslateZ] = useState(0)

  const [rotateX, setRotateX] = useState(0)
  const [rotateY, setRotateY] = useState(0)
  const [rotateZ, setRotateZ] = useState(0)

  const [scaleX, setScaleX] = useState(1)
  const [scaleY, setScaleY] = useState(1)
  const [scaleZ, setScaleZ] = useState(1)

  useEffect(() => {
    const transformParts = [
      `translate3d(${translateX}px, ${translateY}px, ${translateZ}px)`,
      `scale3d(${scaleX}, ${scaleY}, ${scaleZ})`,
      `rotateX(${rotateX}deg)`,
      `rotateY(${rotateY}deg)`,
      `rotateZ(${rotateZ}deg)`,
    ]
    onChange(transformParts.join(' '))
  }, [
    translateX,
    translateY,
    translateZ,
    rotateX,
    rotateY,
    rotateZ,
    scaleX,
    scaleY,
    scaleZ,
  ])

  return (
    <section>
      <h3 className="m-0">CSS Transform</h3>
      <p className="p-0 m-0">
        <NumberInput
          label="translateX"
          value={translateX}
          setValue={setTranslateX}
          step={10}
        />
        <NumberInput
          label="translateY"
          value={translateY}
          setValue={setTranslateY}
          step={10}
        />
        <NumberInput
          label="translateZ"
          value={translateZ}
          setValue={setTranslateZ}
          step={10}
        />
        <NumberInput
          label="rotateX"
          value={rotateX}
          setValue={setRotateX}
          step={5}
        />
        <NumberInput
          label="rotateY"
          value={rotateY}
          setValue={setRotateY}
          step={5}
        />
        <NumberInput
          label="rotateZ"
          value={rotateZ}
          setValue={setRotateZ}
          step={5}
        />
        <NumberInput
          label="scaleX"
          value={scaleX}
          setValue={setScaleX}
          step={0.1}
        />
        <NumberInput
          label="scaleY"
          value={scaleY}
          setValue={setScaleY}
          step={0.1}
        />
        <NumberInput
          label="scaleZ"
          value={scaleZ}
          setValue={setScaleZ}
          step={0.1}
        />
        <button
          className="btn btn-error btn-outline btn-sm"
          onClick={e => {
            setTranslateX(0)
            setTranslateY(0)
            setTranslateZ(0)
            setRotateX(0)
            setRotateY(0)
            setRotateZ(0)
            setScaleX(1)
            setScaleY(1)
            setScaleZ(1)
          }}
        >
          ❌
        </button>
      </p>
    </section>
  )
}

function entityTransform(
  ref: RefObject<ModelRef>,
  cb: (e: DOMMatrix) => DOMMatrixReadOnly,
) {
  let current = ref.current
  if (current === null) return
  current.entityTransform = cb(DOMMatrix.fromMatrix(current.entityTransform))
}

function EntityTransform({ model }: { model: RefObject<ModelRef> }) {
  return (
    <section>
      <h3 className="m-0">Entity Transform</h3>
      <p className="p-0">
        <Toggle
          label="translateX"
          step={10}
          setValue={val => entityTransform(model, e => e.translate(val, 0, 0))}
        />
        <Toggle
          label="translateY"
          step={10}
          setValue={val => entityTransform(model, e => e.translate(0, val, 0))}
        />
        <Toggle
          label="translateZ"
          step={10}
          setValue={val => entityTransform(model, e => e.translate(0, 0, val))}
        />
        <Toggle
          label="rotateX"
          step={5}
          setValue={val => entityTransform(model, e => e.rotate(val, 0, 0))}
        />
        <Toggle
          label="rotateY"
          step={5}
          setValue={val => entityTransform(model, e => e.rotate(0, val, 0))}
        />
        <Toggle
          label="rotateZ"
          step={5}
          setValue={val => entityTransform(model, e => e.rotate(0, 0, val))}
        />
        <Toggle
          label="scaleX"
          step={0.1}
          setValue={val => entityTransform(model, e => e.scale(1 + val, 1, 1))}
        />
        <Toggle
          label="scaleY"
          step={0.1}
          setValue={val => entityTransform(model, e => e.scale(1, 1 + val, 1))}
        />
        <Toggle
          label="scaleZ"
          step={0.1}
          setValue={val => entityTransform(model, e => e.scale(1, 1, 1 + val))}
        />
        <button
          className="btn btn-error btn-outline btn-sm"
          onClick={e => {
            const resetCSS = `translate3d(0, 0, 0) scale3d(1, 1, 1) rotateX(0) rotateY(0) rotateZ(0)`
            entityTransform(model, e => e.setMatrixValue(resetCSS))
          }}
        >
          ❌
        </button>
      </p>
    </section>
  )
}

type InputProps = {
  label: string
  step: number
  value: number
  setValue: (val: number) => void
}
function NumberInput({ label, value, setValue, step }: InputProps) {
  return (
    <span className="m-1 inline-block">
      <label>{label}:</label>
      <button
        className="btn btn-neutral btn-sm"
        onClick={() => setValue(value - step)}
      >
        -
      </button>
      <input
        className="input input-sm input-bordered w-16"
        type="number"
        step={step}
        value={value}
        onChange={e => setValue(parseFloat(e.currentTarget.value))}
      />
      <button
        className="btn btn-neutral btn-sm"
        onClick={() => setValue(value + step)}
      >
        +
      </button>{' '}
    </span>
  )
}

type ToggleProps = {
  label: string
  step: number
  setValue: (delta: number) => void
}
function Toggle({ label, setValue, step }: ToggleProps) {
  return (
    <span className="m-1 inline-block">
      <button className="btn btn-neutral btn-sm" onClick={e => setValue(-step)}>
        -
      </button>
      <label>{label}</label>
      <button className="btn btn-neutral btn-sm" onClick={e => setValue(step)}>
        +
      </button>{' '}
    </span>
  )
}

export default App
