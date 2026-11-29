import { AlertTriangle, Barcode, Camera, CameraOff, Search } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { lookupBarcodeApi } from '../api'
import { GradeBadge } from '../components/GradeBadge'
import { SugarCubeVisualizer } from '../components/SugarCubeVisualizer'
import { useToast } from '../components/Toast'
import type { BarcodeProduct } from '../types'

const SAMPLE_BARCODES = [
  { label: 'Nutella (3017620422003)', code: '3017620422003' },
  { label: 'Coca-Cola (5449000000996)', code: '5449000000996' }
]

export function BarcodeScan() {
  const [code, setCode] = useState('')
  const [product, setProduct] = useState<BarcodeProduct | null>(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [scanning, setScanning] = useState(false)
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null)
  const { showToast } = useToast()

  const searchBarcode = async (targetCode: string) => {
    const cleaned = targetCode.trim()
    if (!/^\d{8,14}$/.test(cleaned)) {
      setErrorMsg('Please enter a valid 8 to 14 digit numeric barcode.')
      return
    }
    setLoading(true)
    setErrorMsg('')
    setProduct(null)
    try {
      const data = await lookupBarcodeApi(cleaned)
      setProduct(data)
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as { response?: { status?: number } }).response?.status
          : undefined
      if (status === 404) {
        setErrorMsg(`No product found in Open Food Facts for barcode ${cleaned}.`)
      } else {
        setErrorMsg('Open Food Facts lookup failed or you are offline. Try again or browse local snacks.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void searchBarcode(code)
  }

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
      } catch {
        // ignore stop errors
      }
      scannerRef.current = null
    }
    setScanning(false)
  }

  const startCamera = async () => {
    setErrorMsg('')
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      setScanning(true)
      const qr = new Html5Qrcode('barcode-reader')
      scannerRef.current = qr
      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 140 } },
        decodedText => {
          setCode(decodedText)
          void stopCamera()
          showToast(`Scanned barcode ${decodedText}`, 'success')
          void searchBarcode(decodedText)
        },
        () => {}
      )
    } catch {
      setScanning(false)
      setErrorMsg('Camera unavailable or permission denied. You can still type a barcode manually below.')
    }
  }

  useEffect(() => {
    return () => {
      void stopCamera()
    }
  }, [])

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div>
        <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
          Open Food Facts Integration
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-zinc-900 sm:text-4xl dark:text-zinc-100">
          Barcode Nutrition Scanner
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Scan a packaged snack barcode with your camera or enter an 8–14 digit EAN/UPC code.
        </p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 dark:border-zinc-700 dark:bg-zinc-800">
            <Barcode className="h-4 w-4 text-zinc-400" />
            <input
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Enter 8-14 digit barcode (e.g. 5449000000996)"
              aria-label="Barcode number"
              className="w-full bg-transparent text-sm outline-none dark:text-zinc-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-50"
          >
            <Search className="h-4 w-4" /> {loading ? 'Looking up...' : 'Lookup'}
          </button>
          <button
            type="button"
            onClick={() => (scanning ? void stopCamera() : void startCamera())}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {scanning ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            {scanning ? 'Stop Camera' : 'Scan Camera'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500">Try sample:</span>
          {SAMPLE_BARCODES.map(sample => (
            <button
              key={sample.code}
              type="button"
              onClick={() => {
                setCode(sample.code)
                void searchBarcode(sample.code)
              }}
              className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-zinc-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div id="barcode-reader" className={`mt-4 overflow-hidden rounded-xl ${scanning ? 'block' : 'hidden'}`} />
      </div>

      {errorMsg && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {product && (
        <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-violet-700 uppercase dark:text-violet-400">
                {product.brand} · Barcode {product.barcode}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                {product.name}
              </h2>
              {product.incompleteData && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Incomplete data (missing: {product.missingFields.join(', ')})
                </span>
              )}
            </div>
            <GradeBadge
              grade={product.nutriScore.grade}
              trafficLight={product.nutriScore.trafficLight}
              showLabel
              size="lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Calories', product.nutrition.calories, 'kcal'],
              ['Protein', product.nutrition.protein, 'g'],
              ['Sugar', product.nutrition.sugar, 'g'],
              ['Sodium', product.nutrition.sodium, 'mg']
            ].map(([label, val, unit]) => (
              <div key={String(label)} className="rounded-xl bg-stone-50 p-3 dark:bg-zinc-800">
                <span className="text-xs text-zinc-500">{label}</span>
                <strong className="mt-0.5 block text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                  {val} {unit}
                </strong>
              </div>
            ))}
          </div>

          {(product.is_beverage || product.nutrition.sugar >= 4) && (
            <SugarCubeVisualizer sugarGrams={product.nutrition.sugar} label="100g / 100ml" />
          )}

          <p className="rounded-xl bg-zinc-900 p-4 text-xs font-medium text-zinc-200 dark:bg-zinc-800">
            {product.exercise.summary}
          </p>
        </section>
      )}
    </main>
  )
}
